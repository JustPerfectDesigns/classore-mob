import GridBg from '@/assets/illustrations/grid-bg'
import { GradientRenderer } from '@/components/gradient-renderer'
import { useSetIsModalOpen } from '@/store/modal'
import {
	BottomSheetBackdrop,
	BottomSheetModal,
	BottomSheetTextInput,
	BottomSheetView,
	useBottomSheetModal,
} from '@gorhom/bottom-sheet'
import type { BottomSheetDefaultBackdropProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetBackdrop/types'
import type { BottomSheetTextInputProps } from '@gorhom/bottom-sheet/lib/typescript/components/bottomSheetTextInput'
import { cssInterop } from 'nativewind'
import * as React from 'react'
import { Pressable, StyleSheet } from 'react-native'
import { twMerge } from 'tailwind-merge'
import { IconImage } from './image'
import { View } from './lean-view'

type Variants = 'primary' | 'secondary' | 'destructive' | 'success'
interface BottomSheetProps extends React.ComponentProps<typeof BottomSheetModal> {
	title?: string
	children: React.ReactNode
	className?: string
	variant?: Variants
	backdropPress?: (() => void) | undefined
}

const gradients: Record<Variants, string[]> = {
	primary: [
		'linear-gradient(0deg, #FFFFFF, #FFFFFF)',
		'linear-gradient(180deg, rgba(111, 66, 193, 0.092) 2.11%, rgba(111, 66, 193, 0) 21.34%)',
	],
	secondary: [
		'linear-gradient(0deg, #FFFFFF, #FFFFFF)',
		'linear-gradient(360deg, rgba(111, 66, 193, 0) 47.43%, rgba(246, 127, 54, 0.12) 100%)',
	],
	destructive: [
		'linear-gradient(0deg, #FFFFFF, #FFFFFF)',
		'linear-gradient(180deg, rgba(223, 28, 65, 0.092) 2.11%, rgba(223, 28, 65, 0) 21.34%)',
	],
	success: [
		'linear-gradient(0deg, #FFFFFF, #FFFFFF)',
		'linear-gradient(180deg, rgba(49, 159, 67, 0.098) 2.11%, rgba(49, 159, 67, 0) 48.08%)',
	],
}

cssInterop(BottomSheetView, {
	className: 'style',
})

export const BottomSheet = React.forwardRef<BottomSheetModal, BottomSheetProps>(
	(
		{
			children,
			title,
			className,
			variant = 'primary',
			containerStyle,
			backdropPress,
			...props
		},
		ref
	) => {
		const setIsModalOpen = useSetIsModalOpen()
		const { dismiss } = useBottomSheetModal()

		const onChange = (index: number) => {
			if (index < 0) {
				setIsModalOpen(false)
			} else {
				setIsModalOpen(true)
			}
		}

		const renderBackdrop = React.useCallback(
			(props: React.JSX.IntrinsicAttributes & BottomSheetDefaultBackdropProps) => (
				<BottomSheetBackdrop
					{...props}
					appearsOnIndex={0}
					disappearsOnIndex={-1}
					opacity={0.7}
					{...(backdropPress ? { onPress: backdropPress } : {})}
				/>
			),
			[backdropPress]
		)

		return (
			<BottomSheetModal
				ref={ref}
				backdropComponent={renderBackdrop}
				keyboardBehavior='interactive'
				keyboardBlurBehavior='restore'
				enableDynamicSizing={false}
				onChange={onChange}
				handleStyle={{ display: 'none' }}
				{...props}>
				<View style={[styles.contentContainer, containerStyle]}>
					<GradientRenderer
						className={twMerge('rounded-t-xl p-4', className)}
						cssGradients={gradients[variant]}>
						<View className='absolute -top-80 left-0 z-0'>
							<GridBg />
						</View>
						<Pressable
							onPress={() => dismiss()}
							accessibilityLabel='Close'
							className='bg-white ml-auto size-8 rounded-full items-center justify-center'>
							<IconImage
								source={require('@/assets/icons/x-close.svg')}
								style={{
									width: 18,
									height: 18,
								}}
							/>
						</Pressable>

						{children}
					</GradientRenderer>
				</View>
			</BottomSheetModal>
		)
	}
)

export const BottomSheetInput = React.forwardRef<
	React.ElementRef<typeof BottomSheetTextInput>,
	BottomSheetTextInputProps
>((props, ref) => <BottomSheetTextInput ref={ref} {...props} />)
cssInterop(BottomSheetInput, {
	className: 'style',
})

const styles = StyleSheet.create({
	contentContainer: {
		flex: 1,
		padding: 8,
		position: 'relative',
	},
})
