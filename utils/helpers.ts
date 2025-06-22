import { format } from 'date-fns/format'
import { parseISO } from 'date-fns/parseISO'
import * as Linking from 'expo-linking'

type Options = Parameters<typeof format>[2]

export function openLinkInBrowser(url: string) {
	Linking.canOpenURL(url).then(canOpen => canOpen && Linking.openURL(url))
}

export const formatDate = ({
	date,
	dateFormat,
	options,
}: {
	date: string
	dateFormat?: string
	options?: Options
}) => {
	return format(parseISO(date), dateFormat ?? 'dd MMM, yyyy', options)
}
