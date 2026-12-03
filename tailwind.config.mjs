import typography from '@tailwindcss/typography'

/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
	theme: {
		extend: {
			colors: {
				bone: '#ecebe6',
				paper: '#f6f5f1',
				ink: '#0b0b0c',
				smoke: '#6f6f69',
				line: 'rgba(11, 11, 12, 0.12)',
				acid: '#c9ff3d',
				acidDeep: '#a8e600',
				cobalt: '#2f53ff',
			},
			fontFamily: {
				sans: ['"Onest Variable"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
				serif: ['"Instrument Serif"', 'ui-serif', 'Georgia', 'serif'],
				mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
			},
			letterSpacing: {
				tightest: '-0.07em',
			},
			animation: {
				marquee: 'marquee 42s linear infinite',
				'marquee-reverse': 'marquee-reverse 42s linear infinite',
				'spin-slow': 'spin 22s linear infinite',
				float: 'float 7s ease-in-out infinite',
				'soft-pulse': 'soft-pulse 3.2s ease-in-out infinite',
			},
			keyframes: {
				marquee: {
					'0%': { transform: 'translate3d(0,0,0)' },
					'100%': { transform: 'translate3d(-50%,0,0)' },
				},
				'marquee-reverse': {
					'0%': { transform: 'translate3d(-50%,0,0)' },
					'100%': { transform: 'translate3d(0,0,0)' },
				},
				float: {
					'0%, 100%': { transform: 'translateY(0)' },
					'50%': { transform: 'translateY(-12px)' },
				},
				'soft-pulse': {
					'0%, 100%': { opacity: '1' },
					'50%': { opacity: '0.35' },
				},
			},
		},
	},
	plugins: [typography],
}
