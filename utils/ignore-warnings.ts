import { LogBox } from 'react-native'

LogBox.ignoreLogs([
	'Constants.deviceYearClass',
	'No native splash screen',
	"The provided value 'ms-stream' is not a valid 'responseType'.",
	"The provided value 'moz-chunked-arraybuffer' is not a valid 'responseType'.",
	"Constants.platform.ios.model has been deprecated in favor of expo-device's Device.modelName property.",
	'ExponentGLView',
	"[react-native-gesture-handler] Seems like you're using an old API with gesture components",
	'Sending `onAnimatedValueUpdate` with no listeners registered.', // `react-native-tab-view` waring issue.
	'Did not receive response to shouldStartLoad in time', // warning from @magic-sdk/react-native's react-native-webview dependency. https://github.com/react-native-webview/react-native-webview/issues/124,
	"Looks like you're trying",
])