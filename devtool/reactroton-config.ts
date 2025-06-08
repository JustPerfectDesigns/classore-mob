import { queryClient } from '@/services/query-wrapper'
import { router } from 'expo-router'
import { ArgType } from 'reactotron-core-client'
import Reactotron, { openInEditor } from 'reactotron-react-native'
import {
	QueryClientManager,
	reactotronReactQuery,
} from 'reactotron-react-query'

const queryClientManager = new QueryClientManager({
	// @ts-expect-error
	queryClient,
})

const reactotron = Reactotron.configure({
	name: require('../package.json').name,
	onConnect: () => {
		/** since this file gets hot reloaded, let's clear the past logs every time we connect */
		Reactotron.clear()
	},
	onDisconnect: () => {
		queryClientManager.unsubscribe()
	},
})
	// .use(mmkvPlugin({ storage }))
	.useReactNative({
		networking: {
			ignoreUrls: /symbolicate/,
		},
		errors: { veto: stackFrame => false },
		overlay: false,
	})

reactotron.use(reactotronReactQuery(queryClientManager))
reactotron.use(openInEditor())

// CUSTOM COMMANDS
reactotron.onCustomCommand<[{ name: 'route'; type: ArgType.String }]>({
	command: 'navigateTo',
	handler: args => {
		const { route } = args ?? {}
		if (route) {
			Reactotron.log(`Navigating to: ${route}`)
			router.navigate(route as any) // this should be tied to the navigator, but since this is for debugging, we can navigate to illegal routes
		} else {
			Reactotron.log('Could not navigate. No route provided.')
		}
	},
	title: 'Navigate To Screen',
	description: 'Navigates to a screen by name.',
	args: [{ name: 'route', type: ArgType.String }],
})

reactotron.onCustomCommand({
	title: 'Go Back',
	description: 'Goes back',
	command: 'goBack',
	handler: () => {
		Reactotron.log('Going back')
		router.back()
	},
})

reactotron.connect()