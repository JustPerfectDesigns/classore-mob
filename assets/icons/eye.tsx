import * as React from 'react'
import Svg, { Path, type SvgProps } from 'react-native-svg'

const Eye = (props: SvgProps) => (
	<Svg width={25} height={24} fill='none' {...props}>
		<Path
			fill='#CDD0D5'
			d='M12.5 3.9c4.853 0 8.89 3.492 9.737 8.1-.846 4.608-4.884 8.1-9.737 8.1S3.61 16.608 2.763 12c.846-4.608 4.884-8.1 9.737-8.1Zm0 14.4a8.105 8.105 0 0 0 7.9-6.3 8.105 8.105 0 0 0-15.8 0 8.104 8.104 0 0 0 7.9 6.3Zm0-2.25a4.05 4.05 0 1 1 0-8.1 4.05 4.05 0 0 1 0 8.1Zm0-1.8a2.25 2.25 0 1 0 0-4.5 2.25 2.25 0 0 0 0 4.5Z'
		/>
	</Svg>
)
export default Eye
