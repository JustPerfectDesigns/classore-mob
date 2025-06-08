import NetInfo, { type NetInfoState } from '@react-native-community/netinfo'

/**
 * Checks if the device is currently online.
 */
export const isOnline = async () => {
	const state: NetInfoState = await NetInfo.fetch()
	return state.isConnected ?? false
}