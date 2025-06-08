import * as React from 'react'
import { useWindowDimensions } from 'react-native'
import RenderHTML, {
	defaultSystemFonts,
	type MixedStyleRecord,
} from 'react-native-render-html'

type RenderHTMLToNativeProps = {
	html: string
	truncate?: boolean
	fontSize?: number
	maxLength?: number
}

const systemFonts = [
	'geist-regular',
	'geist-medium',
	'geist-semibold',
	'geist-bold',
	'geist-extrabold',
	...defaultSystemFonts,
]

export const RenderHTMLToNative = ({
	html,
	truncate = false,
	maxLength = 250,
}: RenderHTMLToNativeProps) => {
	const { width } = useWindowDimensions()

	const tagStyles: MixedStyleRecord = React.useMemo(
		() => ({
			p: {
				fontFamily: 'geist-regular',
				fontSize: 12,
				color: '#868C98',
			},
			h1: {
				fontFamily: 'geist-regular',
				fontSize: 12,
				color: '#868C98',
			},
			h2: {
				fontFamily: 'geist-regular',
				fontSize: 12,
				color: '#868C98',
			},
			h3: {
				fontFamily: 'geist-regular',
				fontSize: 12,
				color: '#868C98',
			},
			h4: {
				fontFamily: 'geist-regular',
				fontSize: 12,
				color: '#868C98',
			},
			h5: {
				fontFamily: 'geist-regular',
				fontSize: 12,
				color: '#868C98',
			},
			li: {
				fontFamily: 'geist-regular',
				fontSize: 12,
				color: '#868C98',
				paddingBottom: 5,
				paddingLeft: 10,
			},
			a: {
				fontFamily: 'geist-medium',
				fontSize: 12,
				color: '#868C98',
				textDecorationLine: 'none',
			},
			img: {
				width: width,
				height: 'auto',
				marginBottom: 8,
			},
			body: {
				fontFamily: 'geist-regular',
				fontSize: 12,
				color: '#868C98',
			},
			strong: {
				fontFamily: 'geist-semibold',
			},
		}),
		[width]
	)

	const truncateHTML = React.useCallback(
		(html: string, maxChars: number): string => {
			// Return if no truncation needed
			if (html.length <= maxChars) return html

			// Simple truncation strategy - more complex versions could:
			// 1. Preserve HTML structure better
			// 2. End at word boundaries rather than mid-word
			// 3. Ensure HTML tags are properly closed

			// Basic approach - look for the last > before our cutoff
			let truncated = html.substring(0, maxChars)

			// Find the last complete tag
			const lastTagClose = truncated.lastIndexOf('</')
			if (lastTagClose > 0) {
				const tagName = truncated.substring(
					lastTagClose + 2,
					truncated.indexOf('>', lastTagClose)
				)
				truncated = truncated.substring(0, lastTagClose)
				truncated += `...</${tagName}>`
			} else {
				// Fallback for cases with no closing tags near cutoff
				const lastTagOpen = truncated.lastIndexOf('<')
				if (lastTagOpen > truncated.lastIndexOf('>')) {
					truncated = truncated.substring(0, lastTagOpen)
				}
				truncated += '...'
			}

			return truncated
		},
		[]
	)

	const displayHTML = !truncate
		? html
		: typeof html === 'string'
			? truncateHTML(html, maxLength)
			: ''

	return (
		<RenderHTML
			source={{ html: displayHTML }}
			contentWidth={width}
			tagsStyles={tagStyles}
			enableExperimentalMarginCollapsing={true}
			enableExperimentalBRCollapsing={true}
			enableExperimentalGhostLinesPrevention={true}
			systemFonts={systemFonts}
		/>
	)
}
