import * as React from 'react'
import Svg, { Path, type SvgProps } from 'react-native-svg'
const Check = (props: SvgProps) => (
	<Svg width={24} height={24} fill='#000' {...props}>
		<Path d='m10 15.586-3.293-3.293-1.414 1.414L10 18.414l9.707-9.707-1.414-1.414z' />
	</Svg>
)
export default Check
