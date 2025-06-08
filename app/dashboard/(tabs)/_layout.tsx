import { BottomTabBar } from '@/components/bottom-tabbar'
import { Tabs } from 'expo-router'
import * as React from 'react'

const BottomTabLayout = () => {
	return (
		<Tabs
			tabBar={props => <BottomTabBar {...props} />}
			screenOptions={{ headerShown: false, animation: 'fade' }}>
			<Tabs.Screen
				name='index'
				// options={{
				// 	title: 'Home',
				// 	tabBarIcon: () => require('@/assets/icons/home-line.svg'),
				// }}
			/>
			<Tabs.Screen
				name='categories'
				// options={{
				// 	title: 'Categories',
				// 	tabBarIcon: () => require('@/assets/icons/layout-grid-line.svg'),
				// }}
			/>
			<Tabs.Screen
				name='my-courses'
				// options={{
				// 	title: 'My Courses',
				// 	tabBarIcon: () => require('@/assets/icons/graduation-cap-line.svg'),
				// }}
			/>
			<Tabs.Screen
				name='forum'
				// options={{
				// 	title: 'Forum',
				// 	tabBarIcon: () => require('@/assets/icons/team-line.svg'),
				// }}
			/>
			<Tabs.Screen
				name='more'
				// options={{
				// 	title: 'More',
				// 	tabBarIcon: () => require('@/assets/icons/more-fill.svg'),
				// }}
			/>
		</Tabs>
	)
}

export default BottomTabLayout
