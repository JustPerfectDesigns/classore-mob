/**
 * Formats a given number according to the specified options using the
 * Nigerian locale. If the value provided is not a number, it returns the
 * original value.
 *
 * @param value - The number to format.
 * @param options - Optional Intl.NumberFormatOptions to customize the
 * formatting.
 * @returns The formatted number as a string or the original value if it's
 * not a number.
 */

export const formatNumber = (
	value: number,
	options?: Intl.NumberFormatOptions
) => {
	if (typeof value !== 'number') return value
	return new Intl.NumberFormat('en-NG', options).format(value)
}


/**
 * Formats a given number as a currency according to the specified options
 * using the Nigerian locale. If the value provided is not a number, it
 * returns the original value.
 *
 * @param value - The number to format.
 * @param options - Optional Intl.NumberFormatOptions to customize the
 * formatting.
 * @returns The formatted number as a string or the original value if it's
 * not a number.
 */
export const formatCurrency = (
	value: number,
	options?: Intl.NumberFormatOptions
) => {
	return formatNumber(value, {
		style: 'currency',
		currency: 'NGN',
		maximumFractionDigits: 2,
		minimumFractionDigits: 0,
		...options,
	})
}

/**
 * Returns the ordinal suffix of a given number.
 *
 * @param n - The number to convert to an ordinal string.
 * @returns The ordinal string representation of the number.
 */
export const getOrdinal = (n: number): string => {
	const s = ['th', 'st', 'nd', 'rd']
	const v = n % 100
	return n.toString() + (s[(v - 20) % 10] || s[v] || s[0])
}
