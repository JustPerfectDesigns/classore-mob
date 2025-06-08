export function greetUser() {
	let greeting: string
	const hour = new Date().getHours()

	if (hour >= 5 && hour < 12) {
		greeting = 'Good morning 🌞'
	} else if (hour >= 12 && hour < 18) {
		greeting = 'Good afternoon ☀️'
	} else if (hour >= 18 && hour < 22) {
		greeting = 'Good evening 🌙'
	} else {
		greeting = 'Good night, 🌜'
	}

	return greeting
}
