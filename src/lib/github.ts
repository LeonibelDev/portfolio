export interface GitHubUser {
	login: string
	name: string | null
	bio: string | null
	avatar_url: string
	html_url: string
	public_repos: number
	followers: number
	following: number
	blog: string | null
	location: string | null
}

export interface GitHubRepo {
	name: string
	full_name: string
	html_url: string
	description: string | null
	language: string | null
	stargazers_count: number
	forks_count: number
	topics: string[]
	pushed_at: string
	homepage: string | null
	fork: boolean
	archived: boolean
}

export interface FeaturedRepo {
	repo: string
	title: string
	description: string
	type: string
	signal: string
	tags: string[]
	lang: string
	pattern: 'grid' | 'dots' | 'rings'
	url: string
	homepage: string | null
	stars: number
	forks: number
	pushedAt: string
}

interface FeatureConfig {
	repo: string
	title: string
	description: string
	type: string
	signal: string
	tags: string[]
	lang: string
	pattern: 'grid' | 'dots' | 'rings'
}

const USERNAME = 'LeonibelDev'

const FEATURED: FeatureConfig[] = [
	{
		repo: 'askme',
		title: 'MyTechBlog.dev',
		description:
			'A high-performance technical publishing platform. I built the Go backend, content modelling and retrieval layer behind the blog, focused on fast reads, clean APIs and maintainable domain logic.',
		type: 'Editorial platform',
		signal: 'GET /posts → 200 OK',
		tags: ['Go', 'PostgreSQL', 'REST API', 'Backend'],
		lang: 'Go',
		pattern: 'grid',
	},
	{
		repo: 'SaveMyPass.dev',
		title: 'SaveMyPass.dev',
		description:
			'A zero-knowledge password manager built around privacy. Encrypted vaults, secure credential flows and a full-stack architecture where the server never sees what it stores.',
		type: 'Security product',
		signal: 'vault / encrypted',
		tags: ['Vue', 'Java', 'Spring Boot', 'Security'],
		lang: 'Vue',
		pattern: 'dots',
	},
	{
		repo: 'secure-studio',
		title: 'Secure Studio',
		description:
			'A Spring Boot API for managing and monitoring sensors in real time. Designed around clean service boundaries, authenticated endpoints and operational visibility.',
		type: 'Monitoring system',
		signal: 'sensor_04 / online',
		tags: ['Java', 'Spring Boot', 'REST', 'Monitoring'],
		lang: 'Java',
		pattern: 'rings',
	},
	{
		repo: 'url-shortener',
		title: 'Cuurt.cc',
		description:
			'A URL shortener with custom Base62 encoding and encrypted redirects. Optimised for fast lookups and efficient storage under traffic, with a minimal Go service surface.',
		type: 'Infrastructure tool',
		signal: 'short / e607ba72',
		tags: ['Go', 'Base62', 'System design', 'Security'],
		lang: 'Go',
		pattern: 'grid',
	},
	{
		repo: 'pgg-cli',
		title: 'pgg-cli',
		description:
			'A secure terminal password generator written in Go on top of crypto/rand. Command parsing, flags and file-system operations shaped around developer ergonomics.',
		type: 'Developer utility',
		signal: '$ pgg run --safe',
		tags: ['Go', 'CLI', 'crypto/rand', 'DevTools'],
		lang: 'Go',
		pattern: 'dots',
	},
	{
		repo: 'Email-Messaging-API-Java',
		title: 'Email Messaging API',
		description:
			'A REST API for dispatching customised, template-driven emails through SMTP. Clean payload contracts and a focused endpoint surface built with Spring Boot.',
		type: 'Backend service',
		signal: 'POST /email → 202',
		tags: ['Java', 'Spring Boot', 'SMTP', 'REST'],
		lang: 'Java',
		pattern: 'rings',
	},
]

const FALLBACK_USER: GitHubUser = {
	login: USERNAME,
	name: 'Leonibel SR',
	bio: 'Backend Developer',
	avatar_url: 'https://avatars.githubusercontent.com/u/62193026?v=4',
	html_url: 'https://github.com/leonibeldev',
	public_repos: 25,
	followers: 3,
	following: 3,
	blog: 'https://www.mytechblog.dev/',
	location: 'Santo Domingo, Dominican Republic',
}

const FALLBACK_REPOS: GitHubRepo[] = [
	{
		name: 'askme',
		full_name: 'LeonibelDev/askme',
		html_url: 'https://github.com/LeonibelDev/askme',
		description: 'Personal blog backend - go',
		language: 'Go',
		stargazers_count: 1,
		forks_count: 0,
		topics: ['backend-api', 'go'],
		pushed_at: '2026-03-08T16:50:31Z',
		homepage: '',
		fork: false,
		archived: false,
	},
	{
		name: 'SaveMyPass.dev',
		full_name: 'LeonibelDev/SaveMyPass.dev',
		html_url: 'https://github.com/LeonibelDev/SaveMyPass.dev',
		description: 'Secure, private password management powered by Zero-Knowledge security',
		language: 'Vue',
		stargazers_count: 1,
		forks_count: 0,
		topics: ['full-stack', 'java', 'spring-boot'],
		pushed_at: '2026-07-23T05:52:16Z',
		homepage: 'https://leonibeldev.github.io/SaveMyPass.dev/',
		fork: false,
		archived: false,
	},
	{
		name: 'secure-studio',
		full_name: 'LeonibelDev/secure-studio',
		html_url: 'https://github.com/LeonibelDev/secure-studio',
		description: 'Secure Studio is a backend API built with Spring Boot for managing and monitoring sensors in real time',
		language: null,
		stargazers_count: 0,
		forks_count: 0,
		topics: ['java', 'spring-boot', 'spring-security'],
		pushed_at: '2026-03-08T15:25:12Z',
		homepage: '',
		fork: false,
		archived: false,
	},
	{
		name: 'url-shortener',
		full_name: 'LeonibelDev/url-shortener',
		html_url: 'https://github.com/LeonibelDev/url-shortener',
		description: 'A simple URL shortener service built with Go.',
		language: 'HTML',
		stargazers_count: 0,
		forks_count: 0,
		topics: [],
		pushed_at: '2026-04-09T17:34:50Z',
		homepage: '',
		fork: false,
		archived: false,
	},
	{
		name: 'pgg-cli',
		full_name: 'LeonibelDev/pgg-cli',
		html_url: 'https://github.com/LeonibelDev/pgg-cli',
		description: 'pgg is a secure, terminal-based password generator written in Go',
		language: 'Go',
		stargazers_count: 0,
		forks_count: 0,
		topics: [],
		pushed_at: '2026-01-21T16:25:31Z',
		homepage: null,
		fork: false,
		archived: false,
	},
	{
		name: 'Email-Messaging-API-Java',
		full_name: 'LeonibelDev/Email-Messaging-API-Java',
		html_url: 'https://github.com/LeonibelDev/Email-Messaging-API-Java',
		description: 'A robust REST API built with Spring Boot for sending customizable emails.',
		language: 'Java',
		stargazers_count: 0,
		forks_count: 0,
		topics: [],
		pushed_at: '2026-04-09T16:55:51Z',
		homepage: null,
		fork: false,
		archived: false,
	},
]

const headers: Record<string, string> = {
	Accept: 'application/vnd.github+json',
	'User-Agent': 'leonibel-portfolio',
}

const token = import.meta.env.GITHUB_TOKEN
if (token) headers.Authorization = `Bearer ${token}`

async function fetchJson<T>(url: string): Promise<T> {
	const response = await fetch(url, { headers })
	if (!response.ok) throw new Error(`GitHub request failed: ${response.status}`)
	return (await response.json()) as T
}

export interface GitHubData {
	user: GitHubUser
	featured: FeaturedRepo[]
	totalStars: number
	totalRepos: number
	languages: { name: string; count: number }[]
	syncedAt: string
	live: boolean
}

export async function getGitHubData(): Promise<GitHubData> {
	let user = FALLBACK_USER
	let repos = FALLBACK_REPOS
	let live = false

	try {
		const [userResponse, reposResponse] = await Promise.all([
			fetchJson<GitHubUser>(`https://api.github.com/users/${USERNAME}`),
			fetchJson<GitHubRepo[]>(
				`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=pushed&direction=desc`,
			),
		])

		user = userResponse
		repos = reposResponse.filter((repo) => !repo.fork && !repo.archived)
		live = true
	} catch (error) {
		console.warn('[github] Falling back to cached project data.', error)
	}

	const repoMap = new Map(repos.map((repo) => [repo.name.toLowerCase(), repo]))

	const featured = FEATURED.map((item) => {
		const repo = repoMap.get(item.repo.toLowerCase())
		return {
			repo: item.repo,
			title: item.title,
			description: item.description,
			type: item.type,
			signal: item.signal,
			tags: item.tags,
			lang: item.lang,
			pattern: item.pattern,
			url: repo?.html_url || `https://github.com/${USERNAME}/${item.repo}`,
			homepage: repo?.homepage || null,
			stars: repo?.stargazers_count ?? 0,
			forks: repo?.forks_count ?? 0,
			pushedAt: repo?.pushed_at || '',
		} satisfies FeaturedRepo
	})

	const languageCounts = new Map<string, number>()
	repos.forEach((repo) => {
		if (!repo.language) return
		languageCounts.set(repo.language, (languageCounts.get(repo.language) ?? 0) + 1)
	})

	const languages = [...languageCounts.entries()]
		.map(([name, count]) => ({ name, count }))
		.sort((a, b) => b.count - a.count)
		.slice(0, 5)

	return {
		user,
		featured,
		totalStars: repos.reduce((sum, repo) => sum + repo.stargazers_count, 0),
		totalRepos: repos.length,
		languages,
		syncedAt: new Date().toISOString(),
		live,
	}
}
