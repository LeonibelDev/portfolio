export interface XQuotedPost {
	screenName: string
	name: string
	text: string
	media: string | null
}

export interface XPost {
	id: string
	url: string
	createdAt: string
	text: string
	likes: number
	reposts: number
	replies: number
	kind: 'post' | 'quote'
	media: string | null
	quoted: XQuotedPost | null
}

export interface XProfile {
	screenName: string
	name: string
	description: string
	avatar: string
	banner: string
	url: string
	followers: number
	following: number
	tweets: number
	likes: number
	location: string
	joined: string
	live: boolean
	posts: XPost[]
}

interface FxUserResponse {
	code: number
	message: string
	user?: {
		screen_name: string
		name: string
		description: string
		avatar_url: string
		banner_url: string
		url: string
		followers: number
		following: number
		tweets: number
		likes: number
		location: string
		joined: string
	}
}

const SCREEN_NAME = 'SrLeonibel'
const BS = '\\'
const TERM = `${BS}",${BS}"hashtag_entities${BS}"`

const FALLBACK_PROFILE = {
	screenName: SCREEN_NAME,
	name: 'Leonibel Segura Ramirez',
	description: 'Software Engineer student',
	avatar: 'https://pbs.twimg.com/profile_images/2061956083887824896/bVjeKqyc_400x400.jpg',
	banner: 'https://pbs.twimg.com/profile_banners/1280902828614201345/1770320873',
	url: `https://x.com/${SCREEN_NAME}`,
	followers: 36,
	following: 360,
	tweets: 323,
	likes: 1826,
	location: 'Anywhere',
	joined: '2020-07-08',
}

const FALLBACK_POSTS: XPost[] = [
	{
		id: '2048181466467606883',
		url: 'https://x.com/SrLeonibel/status/2048181466467606883',
		createdAt: '2026-04-25T23:24:49Z',
		text: 'I built a developer-focused password manager because existing solutions are either too complex or not built for real workflows. — simple, fast, and security-first. Open to backend/fullstack roles.',
		likes: 3,
		reposts: 0,
		replies: 1,
		kind: 'post',
		media: 'https://pbs.twimg.com/media/HGyaAvoagAASVC6.jpg?format=jpg&name=small',
		quoted: null,
	},
	{
		id: '2027030096620421604',
		url: 'https://x.com/SrLeonibel/status/2027030096620421604',
		createdAt: '2026-02-26T14:36:50Z',
		text: 'Only 3 days left 🔥',
		likes: 0,
		reposts: 0,
		replies: 0,
		kind: 'quote',
		media: null,
		quoted: {
			screenName: 'inesscrypto',
			name: 'Ines',
			text: 'Give me one good reason to buy a Mac mini.',
			media: 'https://pbs.twimg.com/media/HB_CBQiXAAArIZe.jpg?format=jpg&name=small',
		},
	},
	{
		id: '2019497623623733401',
		url: 'https://x.com/SrLeonibel/status/2019497623623733401',
		createdAt: '2026-02-05T19:45:28Z',
		text: 'Did mathematicians cease to be useful when they invented calculators? No…',
		likes: 0,
		reposts: 0,
		replies: 0,
		kind: 'quote',
		media: null,
		quoted: {
			screenName: 'hamptonism',
			name: 'ₕₐₘₚₜₒₙ',
			text: 'Anthropic CEO: Software engineering will be completely obsolete in 6-12 months…',
			media: null,
		},
	},
	{
		id: '2017407862146813953',
		url: 'https://x.com/SrLeonibel/status/2017407862146813953',
		createdAt: '2026-01-31T01:21:30Z',
		text: 'Special mention to @warpdotdev',
		likes: 0,
		reposts: 0,
		replies: 0,
		kind: 'quote',
		media: null,
		quoted: {
			screenName: 'cyber_razz',
			name: 'Abdulkadir | Cybersecurity',
			text: 'We not thesame 😔',
			media: 'https://pbs.twimg.com/media/G_1xp4tXUAAn2JU.jpg?format=jpg&name=small',
		},
	},
	{
		id: '1999818341469340027',
		url: 'https://x.com/SrLeonibel/status/1999818341469340027',
		createdAt: '2025-12-13T12:27:02Z',
		text: 'Team @Google',
		likes: 0,
		reposts: 0,
		replies: 0,
		kind: 'quote',
		media: null,
		quoted: {
			screenName: 'nalinrajput23',
			name: 'Nalin',
			text: 'Which Ecosystem will you Choose?',
			media: 'https://pbs.twimg.com/media/G7951idaIAAgmED.png?format=png&name=small',
		},
	},
]

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const upscaleAvatar = (url: string) => url.replace(/_normal\.(jpg|jpeg|png|webp)$/i, '_400x400.$1')

function optimizeMedia(url: string | undefined | null): string | null {
	if (!url) return null
	if (url.includes('?')) return url
	const extension = url.split('.').pop()?.toLowerCase()
	const format = extension === 'png' ? 'png' : 'jpg'
	return `${url}?format=${format}&name=small`
}

function decodeEscaped(value: string) {
	let decoded = value
	try {
		decoded = JSON.parse(`"${value}"`) as string
	} catch {
		decoded = value
	}
	return decoded.replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\t/g, '\t')
}

function cleanText(value: string) {
	return value
		.replace(/https:\/\/t\.co\/\S+/g, '')
		.replace(/[ \t]+/g, ' ')
		.replace(/\.\s*\n\n\s*—/g, '. —')
		.replace(/\n{3,}/g, '\n\n')
		.trim()
}

function extractString(window: string, field: string): string | null {
	const prefix = `${BS}"${field}${BS}":${BS}"`
	const start = window.indexOf(prefix)
	if (start === -1) return null

	const valueStart = start + prefix.length
	const end = window.indexOf(TERM, valueStart)
	if (end === -1) return null

	return decodeEscaped(window.slice(valueStart, end))
}

function extractNumber(window: string, field: string): number | null {
	const prefix = `${BS}"${field}${BS}":`
	const start = window.indexOf(prefix)
	if (start === -1) return null

	const match = window.slice(start + prefix.length).match(/^(\d+)/)
	return match ? Number(match[1]) : null
}

function extractMedia(window: string): string | null {
	const prefix = `${BS}"media_url_https${BS}":${BS}"`
	const start = window.indexOf(prefix)
	if (start === -1) return null

	const valueStart = start + prefix.length
	const end = window.indexOf(`${BS}"`, valueStart)
	if (end === -1) return null

	return optimizeMedia(window.slice(valueStart, end))
}

function extractQuoted(window: string): XQuotedPost | null {
	const index = window.indexOf(`${BS}"quoted_tweet_results${BS}"`)
	if (index === -1) return null

	const quotedWindow = window.slice(index)
	const screenName = quotedWindow.match(/\\"screen_name\\":\\"([^\\"]+)\\"/)?.[1]
	const name = quotedWindow.match(/\\"name\\":\\"([^\\"]+)\\"/)?.[1]
	const text = extractString(quotedWindow, 'full_text')
	if (!screenName || !name) return null

	return {
		screenName,
		name,
		text: cleanText(text ?? ''),
		media: extractMedia(quotedWindow),
	}
}

function parsePosts(html: string): XPost[] {
	const entries = [...html.matchAll(/\\"entry_id\\":\\"tweet-(\d+)\\"/g)]
	const posts: XPost[] = []
	let previousEnd = 0

	for (const entry of entries) {
		const id = entry[1]
		const end = entry.index ?? 0
		const restToken = `${BS}"rest_id${BS}":${BS}"${id}${BS}"`
		const start = html.indexOf(restToken, previousEnd)

		if (start === -1 || start > end) {
			previousEnd = end
			continue
		}

		const window = html.slice(start, end)
		const quotedIndex = window.indexOf(`${BS}"quoted_tweet_results${BS}"`)
		const mainWindow = quotedIndex === -1 ? window : window.slice(0, quotedIndex)
		const createdAt = extractNumber(mainWindow, 'created_at_ms')
		const rawText = extractString(mainWindow, 'full_text')

		if (!createdAt || rawText === null) {
			previousEnd = end
			continue
		}

		const quoted = extractQuoted(window)
		posts.push({
			id,
			url: `https://x.com/${SCREEN_NAME}/status/${id}`,
			createdAt: new Date(createdAt).toISOString(),
			text: cleanText(rawText),
			likes: extractNumber(mainWindow, 'favorite_count') ?? 0,
			reposts: extractNumber(mainWindow, 'retweet_count') ?? 0,
			replies: extractNumber(mainWindow, 'reply_count') ?? 0,
			kind: quoted ? 'quote' : 'post',
			media: extractMedia(mainWindow),
			quoted,
		})

		previousEnd = end
	}

	const seen = new Set<string>()
	return posts.filter((post) => {
		if (seen.has(post.id)) return false
		seen.add(post.id)
		return true
	})
}

function parseProfile(html: string) {
	const avatar = html.match(/avatarUrl:"([^"]+)"/)?.[1]
	const banner = html.match(/bannerUrl:"([^"]*)"/)?.[1]
	const description = html.match(/description:"([^"]*)"/)?.[1]
	const followers = html.match(/followers:(\d+)/)?.[1]
	const following = html.match(/following:(\d+)/)?.[1]
	const tweets = html.match(/tweets:(\d+)/)?.[1]
	const name = html.match(/name:"([^"]*)"/)?.[1]
	const screenName = html.match(/screenName:"([^"]*)"/)?.[1]
	const location = html.match(/location:"([^"]*)"/)?.[1]

	return {
		avatar: avatar ? upscaleAvatar(avatar) : undefined,
		banner,
		description,
		followers: followers ? Number(followers) : undefined,
		following: following ? Number(following) : undefined,
		tweets: tweets ? Number(tweets) : undefined,
		name,
		screenName,
		location,
	}
}

async function fetchPage(attempt: number): Promise<{ html: string; posts: XPost[]; profile: ReturnType<typeof parseProfile> }> {
	const response = await fetch(`https://x.com/${SCREEN_NAME}`, {
		headers: {
			Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
			'Accept-Language': 'en-US,en;q=0.9',
			'User-Agent':
				'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0 Safari/537.36',
		},
	})

	if (!response.ok) {
		if (attempt < 3) {
			await sleep(500 * attempt)
			return fetchPage(attempt + 1)
		}
		throw new Error(`X request failed: ${response.status}`)
	}

	const html = await response.text()
	const posts = parsePosts(html)
	if (!posts.length && attempt < 3) {
		await sleep(700 * attempt)
		return fetchPage(attempt + 1)
	}

	return { html, posts, profile: parseProfile(html) }
}

async function fetchFxProfile(attempt: number): Promise<Partial<XProfile>> {
	const response = await fetch(`https://api.fxtwitter.com/${SCREEN_NAME}`, {
		headers: {
			Accept: 'application/json',
			'User-Agent':
				'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/132.0 Safari/537.36',
		},
	})

	if (!response.ok) {
		if (attempt < 4) {
			await sleep(400 * attempt)
			return fetchFxProfile(attempt + 1)
		}
		throw new Error(`FxTwitter request failed: ${response.status}`)
	}

	const payload = (await response.json()) as FxUserResponse
	if (!payload.user || payload.code !== 200) {
		if (attempt < 4) {
			await sleep(400 * attempt)
			return fetchFxProfile(attempt + 1)
		}
		throw new Error('FxTwitter returned no user')
	}

	const user = payload.user
	return {
		screenName: user.screen_name,
		name: user.name,
		description: user.description,
		avatar: upscaleAvatar(user.avatar_url),
		banner: user.banner_url,
		url: user.url,
		followers: user.followers,
		following: user.following,
		tweets: user.tweets,
		likes: user.likes,
		location: user.location,
		joined: user.joined,
	}
}

export async function getXProfile(): Promise<XProfile> {
	const [pageResult, fxResult] = await Promise.allSettled([fetchPage(1), fetchFxProfile(1)])

	const page = pageResult.status === 'fulfilled' ? pageResult.value : null
	const fx = fxResult.status === 'fulfilled' ? fxResult.value : null

	if (!page && !fx) {
		console.warn('[x] Falling back to cached X data.')
	}

	const profile = page?.profile
	const posts = page?.posts.length ? page.posts : FALLBACK_POSTS

	return {
		screenName: profile?.screenName || fx?.screenName || FALLBACK_PROFILE.screenName,
		name: profile?.name || fx?.name || FALLBACK_PROFILE.name,
		description: profile?.description || fx?.description || FALLBACK_PROFILE.description,
		avatar: profile?.avatar || fx?.avatar || FALLBACK_PROFILE.avatar,
		banner: profile?.banner || fx?.banner || FALLBACK_PROFILE.banner,
		url: fx?.url || FALLBACK_PROFILE.url,
		followers: profile?.followers ?? fx?.followers ?? FALLBACK_PROFILE.followers,
		following: profile?.following ?? fx?.following ?? FALLBACK_PROFILE.following,
		tweets: profile?.tweets ?? fx?.tweets ?? FALLBACK_PROFILE.tweets,
		likes: fx?.likes ?? FALLBACK_PROFILE.likes,
		location: profile?.location || fx?.location || FALLBACK_PROFILE.location,
		joined: fx?.joined || FALLBACK_PROFILE.joined,
		live: Boolean(page?.posts.length),
		posts,
	}
}
