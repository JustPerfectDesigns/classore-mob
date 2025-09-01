import { ErrorFallback } from '@/components/error-fallback'
import * as React from 'react'

const Test = () => {
	return <ErrorFallback error={new Error('Test error')} resetError={() => {}} />
}

export default Test