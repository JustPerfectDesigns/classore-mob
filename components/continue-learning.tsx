import { Button } from "@/ui/button";
import { Image } from "@/ui/image";
import { View } from "@/ui/lean-view";
import { Text } from "@/ui/typography";

export const ContinueLearning = () => {
	return (
		<View className='p-3.5 w-92vw mx-auto rounded-xl gap-4 bg-white'>
			<Image
				source={require('@/assets/images/exams-001.jpg')}
				className='w-full h-52 rounded-lg'
				contentFit='cover'
			/>

			<View className='gap-4'>
				<Text className='text-sub'>
					You stopped at JAMB Prep Mathematics chapter 1 the last time you were
					here
				</Text>

				<Button className='rounded-xl'>Continue Learning</Button>
			</View>
		</View>
	)
};
