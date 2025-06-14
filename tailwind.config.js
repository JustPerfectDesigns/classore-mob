const fontFamilies = require("./theme/fonts");
const colors = require("./theme/colors");
const { hairlineWidth } = require("nativewind/theme");

/** @type {import('tailwindcss').Config} */
module.exports = {
	content: [
		'./app/**/*.{js,jsx,ts,tsx}',
		'./components/**/*.{js,jsx,ts,tsx}',
		'./ui/**/*.{js,jsx,ts,tsx}',
		'./primitives/**/*.{js,jsx,ts,tsx}',
	],
	presets: [require('nativewind/preset')],
	darkMode: 'class',
	theme: {
		extend: {
			colors: {
				...colors.colors,
			},
			fontFamily: {
				...fontFamilies.fonts,
			},
			width: {
				// represent 92% of the screen width
				'92vw': '92%',
			},
			spacing: {
				5.5: '22px',
			},
			screens: {
				'2xs': { min: '300px' },
				xs: { max: '575px' }, // Mobile (iPhone 3 - iPhone XS Max).
				sm: { min: '576px', max: '897px' }, // Mobile (matches max: iPhone 11 Pro Max landscape @ 896px).
				md: { min: '898px', max: '1199px' }, // Tablet (matches max: iPad Pro @ 1112px).
				lg: { min: '1200px' }, // Desktop smallest.
				xl: { min: '1259px' }, // Desktop wide.
				'2xl': { min: '1359px' }, // Desktop widescreen.
			},
			borderWidth: {
				default: hairlineWidth(),
			},
		},
	},
	plugins: [],
}
