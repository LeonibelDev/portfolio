export const readingTime = (body: string | undefined) => {
	const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length
	return Math.max(1, Math.ceil(words / 220))
}

export const formatPostDate = (date: Date) =>
	new Intl.DateTimeFormat('en-US', {
		month: 'long',
		day: 'numeric',
		year: 'numeric',
		timeZone: 'UTC',
	}).format(date)
