import type { ConfigContext, ExpoConfig } from '@expo/config'
import packageJSON from './package.json'

const version = packageJSON.version


const APP_ENVIRONMENT = process.env.APP_VARIANT
let AndroidGoogleServicesFile = './google-services-dev.json'
let IosGoogleServicesFile = './GoogleService-Info-dev.plist'

if (APP_ENVIRONMENT === 'preview') {
	AndroidGoogleServicesFile = './google-services-preview.json'
	IosGoogleServicesFile = './GoogleService-Info-preview.plist'
} else if (APP_ENVIRONMENT === 'production') {
	AndroidGoogleServicesFile = './google-services-prod.json'
	IosGoogleServicesFile = './GoogleService-Info-prod.plist'
}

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
		usesAppleSignIn: true,
		bundleIdentifier: process.env.APP_BUNDLE_IDENTIFIER || 'com.classore.dev',
		config: {
			usesNonExemptEncryption: false,
		},
		entitlements: {
			apsEnvironment: 'production',
		},
		infoPlist: {
			UIBackgroundModes: ['remote-notification'],
		},
		googleServicesFile: IosGoogleServicesFile,
	},
	android: {
		adaptiveIcon: {
			foregroundImage:
				process.env.APP_ADAPTIVE_ICON || './assets/images/adaptive-icon-dev.png',
			backgroundColor: '#6F42C1',
		},
		edgeToEdgeEnabled: true,
		package: process.env.APP_BUNDLE_IDENTIFIER || 'com.classore.dev',
		googleServicesFile: process.env.GOOGLE_SERVICES_JSON || AndroidGoogleServicesFile,
	},
	plugins: [
		'expo-router',
		'expo-web-browser',
		[
			'expo-notifications',
			{
				icon: './assets/images/notification-icon.png',
				enableBackgroundRemoteNotifications: true,
			},
		],
		'@react-native-firebase/app',
		[
			'@react-native-google-signin/google-signin',
			{
				iosUrlScheme:
					'com.googleusercontent.apps.224829194037-t8ecl622f8hc94jlc39bgmpog4fsfdu2',
			},
		],
		[
			'@react-native-firebase/messaging',
			{
				android: {
					requestIgnoreBatteryOptimizations: true,
				},
			},
		],
		[
			'expo-image-picker',
			{
				photosPermission:
					'The app accesses your photos to let you select and share a photo from your library.',
				cameraPermission: 'The app accesses the camera to let you take a photo.',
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
