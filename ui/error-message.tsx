import { Text } from './typography'

type ErrorMessageProps = {
	error: string | undefined
}

export const ErrorMessage = ({ error }: ErrorMessageProps) => {
	return <Text className='text-sm tracking-normal text-error'>{error}</Text>
}