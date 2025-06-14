import type { ConfigContext, ExpoConfig } from '@expo/config'
import packageJSON from './package.json'

const version = packageJSON.version

export default ({ config }: ConfigContext): ExpoConfig => ({
	...config,
	name: process.env.APP_NAME || 'Classore (DEV)',
	slug: 'classore',
	version: version.toString(),
	orientation: 'portrait',
	icon: process.env.APP_ICON || './assets/images/icon-dev.png',
	scheme: 'classore',
	userInterfaceStyle: 'automatic',
	newArchEnabled: true,
	ios: {
		supportsTablet: true,
		requireFullScreen: true,
		bundleIdentifier: process.env.APP_BUNDLE_IDENTIFIER || 'com.classore.dev',
		config: {
			usesNonExemptEncryption: false,
		},
		entitlements: {
			apsEnvironment: 'production',
		},
	},
	android: {
		adaptiveIcon: {
			foregroundImage:
				process.env.APP_ADAPTIVE_ICON || './assets/images/adaptive-icon-dev.png',
			backgroundColor: '#6F42C1',
		},
		edgeToEdgeEnabled: true,
		package: process.env.APP_BUNDLE_IDENTIFIER || 'com.classore.dev',
	},
	plugins: [
		'expo-router',
		'expo-web-browser',
		[
			'expo-image-picker',
			{
				photosPermission:
					'The app accesses your photos to let you select and share a photo from your library.',
				cameraPermission: 'The app accesses the camera to let you take a photo.',
			},
		],
		[
			'expo-video',
			{
				supportsBackgroundPlayback: true,
				supportsPictureInPicture: true,
			},
		],
		[
			'react-native-video',
			{
				enableNotificationControls: true,
				enableAndroidPictureInPicture: true,
				enableBackgroundAudio: true,
				androidExtensions: {
					useExoplayerRtsp: false,
					useExoplayerSmoothStreaming: false,
					useExoplayerHls: true,
					useExoplayerDash: false,
				},
			},
		],
		[
			'expo-screen-orientation',
			{
				initialOrientation: 'DEFAULT',
			},
		],
		[
			'expo-splash-screen',
			{
				android: {
					image: './assets/images/splash-icon.png',
					imageWidth: 180,
					resizeMode: 'contain',
					backgroundColor: '#6F42C1',
				},
				ios: {
					image: './assets/images/splash-icon.png',
					imageWidth: 200,
					resizeMode: 'contain',
					backgroundColor: '#6F42C1',
				},
			},
		],
		[
			'expo-font',
			{
				fonts: [
					'./assets/fonts/Geist-Regular.ttf',
					'./assets/fonts/Geist-Medium.ttf',
					'./assets/fonts/Geist-SemiBold.ttf',
					'./assets/fonts/Geist-Bold.ttf',
					'./assets/fonts/Geist-ExtraBold.ttf',
				],
			},
		],
		[
			'@react-native-google-signin/google-signin',
			{
				iosUrlScheme:
					'com.googleusercontent.apps.224829194037-t8ecl622f8hc94jlc39bgmpog4fsfdu2',
			},
		],
		[
			'expo-build-properties',
			{
				android: {
					enableProguardInReleaseBuilds: true,
					enableShrinkResourcesInReleaseBuilds: true,
				},
				ios: {
					useFrameworks: 'static',
				},
			},
		],
		[
			'@react-native-community/datetimepicker',
			{
				android: {
					datePicker: {
						colorAccent: {
							light: '#6F42C1',
						},
						textColorPrimary: {
							light: '#525866',
						},
						textColorPrimaryInverse: { light: '#ffffff' },
						textColorSecondary: { light: '#6F42C1' },
						textColorSecondaryInverse: { light: '#E9E4F7' },
						windowBackground: { light: '#ffffff' },
						colorControlActivated: { light: '#6F42C1' },
						colorControlHighlight: { light: '#D3C4EC' },
					},
					timePicker: {
						background: { light: '#ffffff' },
						headerBackground: { light: '#6F42C1' },
						numbersBackgroundColor: { light: '#E9E4F7' },
						numbersTextColor: { light: '#050505' },
						numbersSelectorColor: { light: '#6F42C1' },
					},
				},
			},
		],
	],
	experiments: {
		typedRoutes: true,
		reactCompiler: true,
		buildCacheProvider: {
			plugin: 'expo-build-disk-cache',
		},
	},
	runtimeVersion: '1.0.0',
	extra: {
		eas: {
			projectId: '623da745-b222-4985-a33e-04beeefd145d',
		},
	},
	updates: {
		url: 'https://u.expo.dev/623da745-b222-4985-a33e-04beeefd145d',
	},
})
