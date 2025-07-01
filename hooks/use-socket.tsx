import * as React from 'react'
import { AppState, type AppStateStatus } from 'react-native'
import io, { type ManagerOptions, type Socket, type SocketOptions } from 'socket.io-client'

// Generic event interface
interface SocketEvent {
	[key: string]: unknown
}

// Connection state type
type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'reconnecting' | 'error'

// Hook options interface
interface UseSocketOptions extends Partial<ManagerOptions & SocketOptions> {
	autoConnect?: boolean
	reconnection?: boolean
	reconnectionAttempts?: number
	reconnectionDelay?: number
	timeout?: number
	forceNew?: boolean
	auth?: Record<string, unknown>
	query?: Record<string, unknown>
	enableLogging?: boolean
	onConnect?: () => void
	onDisconnect?: (reason: string) => void
	onError?: (error: Error) => void
	onReconnect?: (attemptNumber: number) => void
}

// Event listener cleanup function type
type EventCleanup = () => void

// Hook return type
interface UseSocketReturn {
	socket: Socket | null
	connectionState: ConnectionState
	isConnected: boolean
	connectionError: string | null
	connect: () => Socket | null
	disconnect: () => void
	emit: (event: string, data?: unknown, callback?: (response: unknown) => void) => boolean
	on: (event: string, callback: (data: unknown) => void) => EventCleanup | undefined
	once: (event: string, callback: (data: unknown) => void) => void
	off: (event: string, callback?: (...args: unknown[]) => void) => void
	emitWithTimeout: (event: string, data?: unknown, timeout?: number) => Promise<unknown>
	getSocketId: () => string | undefined
}

const useSocket = (serverPath: string, options: UseSocketOptions = {}): UseSocketReturn => {
	const {
		autoConnect = true,
		reconnection = true,
		reconnectionAttempts = 5,
		reconnectionDelay = 1000,
		timeout = 20000,
		forceNew = false,
		auth = {},
		query = {},
		enableLogging = false,
		onConnect,
		onDisconnect,
		onError,
		onReconnect,
		...socketOptions
	} = options

	const [socket, setSocket] = React.useState<Socket | null>(null)
	const [connectionState, setConnectionState] = React.useState<ConnectionState>('disconnected')
	const [connectionError, setConnectionError] = React.useState<string | null>(null)
	const socketRef = React.useRef<Socket | null>(null)

	// Store options in refs to avoid recreating callbacks
	const optionsRef = React.useRef({
		autoConnect,
		reconnection,
		reconnectionAttempts,
		reconnectionDelay,
		timeout,
		forceNew,
		auth,
		query,
		enableLogging,
		onConnect,
		onDisconnect,
		onError,
		onReconnect,
		...socketOptions,
	})

	// Update options ref when they change
	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	React.useEffect(() => {
		optionsRef.current = {
			autoConnect,
			reconnection,
			reconnectionAttempts,
			reconnectionDelay,
			timeout,
			forceNew,
			auth,
			query,
			enableLogging,
			onConnect,
			onDisconnect,
			onError,
			onReconnect,
			...socketOptions,
		}
	}, [
		autoConnect,
		reconnection,
		reconnectionAttempts,
		reconnectionDelay,
		timeout,
		forceNew,
		auth,
		query,
		enableLogging,
		onConnect,
		onDisconnect,
		onError,
		onReconnect,
	])

	const log = React.useCallback((message: string, data?: unknown) => {
		if (optionsRef.current.enableLogging) {
			console.log(`[Socket.IO] ${message}`, data || '')
		}
	}, [])

	const connect = React.useCallback((): Socket | null => {
		if (socketRef.current?.connected) {
			log('Already connected')
			return socketRef.current
		}

		const opts = optionsRef.current
		setConnectionState('connecting')
		log('Connecting to server...', { serverPath })

		const socketInstance = io(serverPath, {
			...opts,
			autoConnect: opts.autoConnect,
			reconnection: opts.reconnection,
			reconnectionAttempts: opts.reconnectionAttempts,
			reconnectionDelay: opts.reconnectionDelay,
			timeout: opts.timeout,
			forceNew: opts.forceNew,
			auth: opts.auth,
			query: opts.query,
			transports: ['websocket', 'polling'],
		})

		// Connection events
		socketInstance.on('connect', () => {
			log('Connected successfully', { socketId: socketInstance.id })
			setConnectionState('connected')
			setConnectionError(null)
			opts.onConnect?.()
		})

		socketInstance.on('disconnect', (reason: string) => {
			log('Disconnected', { reason })
			setConnectionState('disconnected')
			opts.onDisconnect?.(reason)
		})

		socketInstance.on('connect_error', (error: Error) => {
			log('Connection error', { error: error.message })
			setConnectionState('error')
			setConnectionError(error.message)
			opts.onError?.(error)
		})

		socketInstance.on('reconnect', (attemptNumber: number) => {
			log('Reconnected', { attemptNumber })
			setConnectionState('connected')
			setConnectionError(null)
			opts.onReconnect?.(attemptNumber)
		})

		socketInstance.on('reconnect_attempt', (attemptNumber: number) => {
			log('Reconnection attempt', { attemptNumber })
			setConnectionState('reconnecting')
		})

		socketInstance.on('reconnect_error', (error: Error) => {
			log('Reconnection error', { error: error.message })
			setConnectionError(error.message)
		})

		socketInstance.on('reconnect_failed', () => {
			log('Reconnection failed - giving up')
			setConnectionState('error')
			setConnectionError('Failed to reconnect after maximum attempts')
		})

		socketRef.current = socketInstance
		setSocket(socketInstance)

		return socketInstance
	}, [serverPath, log])

	const disconnect = React.useCallback(() => {
		if (socketRef.current) {
			log('Disconnecting...')
			socketRef.current.disconnect()
			socketRef.current = null
			setSocket(null)
			setConnectionState('disconnected')
			setConnectionError(null)
		}
	}, [log])

	// Emit event with optional acknowledgment
	const emit = React.useCallback(
		(event: string, data?: unknown, callback?: (response: unknown) => void): boolean => {
			if (socketRef.current?.connected) {
				log('Emitting event', { event, data })
				if (callback) {
					socketRef.current.emit(event, data, callback)
				} else {
					socketRef.current.emit(event, data)
				}
				return true
			}
			log('Cannot emit - socket not connected', { event })
			return false
		},
		[log]
	)

	// Emit with timeout promise
	const emitWithTimeout = React.useCallback(
		(event: string, data?: unknown, timeoutMs = 5000): Promise<unknown> => {
			return new Promise((resolve, reject) => {
				if (!socketRef.current?.connected) {
					reject(new Error('Socket not connected'))
					return
				}

				const timer = setTimeout(() => {
					reject(new Error(`Timeout waiting for response to ${event}`))
				}, timeoutMs)

				socketRef.current.emit(event, data, (response: unknown) => {
					clearTimeout(timer)
					resolve(response)
				})
			})
		},
		[]
	)

	// Subscribe to events
	const on = React.useCallback(
		(event: string, callback: (data: unknown) => void): EventCleanup | undefined => {
			if (socketRef.current) {
				log('Registering event listener', { event })
				socketRef.current.on(event, callback)

				// Return cleanup function
				return () => {
					log('Removing event listener', { event })
					socketRef.current?.off(event, callback)
				}
			}
			log('Cannot register listener - socket not available', { event })
			return undefined
		},
		[log]
	)

	// Subscribe once
	const once = React.useCallback(
		(event: string, callback: (data: unknown) => void) => {
			if (socketRef.current) {
				log('Registering one-time event listener', { event })
				socketRef.current.once(event, callback)
			}
		},
		[log]
	)

	// Unsubscribe from events
	const off = React.useCallback(
		(event: string, callback?: (...args: unknown[]) => void) => {
			if (socketRef.current) {
				log('Removing event listener', { event })
				socketRef.current.off(event, callback)
			}
		},
		[log]
	)

	// Get socket ID
	const getSocketId = React.useCallback((): string | undefined => {
		return socketRef.current?.id
	}, [])

	// Handle app state changes - using ref for autoConnect to avoid dependency
	React.useEffect(() => {
		const handleAppStateChange = (nextAppState: AppStateStatus) => {
			log('App state changed', { nextAppState })

			if (nextAppState === 'active') {
				// App came to foreground
				if (!socketRef.current?.connected && optionsRef.current.autoConnect) {
					log('App active - reconnecting')
					connect()
				}
			} else if (nextAppState === 'background') {
				// App went to background
				log('App backgrounded')
			}
		}

		const subscription = AppState.addEventListener('change', handleAppStateChange)
		return () => subscription?.remove()
	}, [connect, log])

	// Initialize connection - only depend on serverPath and autoConnect
	// biome-ignore lint/correctness/useExhaustiveDependencies: <explanation>
	React.useEffect(() => {
		if (autoConnect) {
			connect()
		}

		return () => {
			disconnect()
		}
	}, [serverPath, autoConnect]) // Removed connect and disconnect from dependencies

	return {
		socket,
		connectionState,
		isConnected: connectionState === 'connected',
		connectionError,
		connect,
		disconnect,
		emit,
		on,
		once,
		off,
		emitWithTimeout,
		getSocketId,
	}
}

export default useSocket
export type { ConnectionState, EventCleanup, SocketEvent, UseSocketOptions, UseSocketReturn }
