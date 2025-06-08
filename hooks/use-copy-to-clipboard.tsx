import * as Clipboard from 'expo-clipboard';
import { useState } from 'react'

export const useCopyToClipboard = () => {
	const [copied, setCopied] = useState<null | boolean>(null);

	const copy = async (text: string) => {
		try {
			await Clipboard.setStringAsync(text)
			setCopied(true)
		} catch (e: any) {
			setCopied(false);
		} finally {
			// 👇 Show the result feedback for 3 seconds
			setTimeout(() => {
				setCopied(null);
			}, 3000);
		}
	};

	return { copy, copied } as const;
};