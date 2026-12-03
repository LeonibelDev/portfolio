import { defineConfig } from 'astro/config'

import tailwind from '@astrojs/tailwind'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import rehypeSlug from 'rehype-slug'

// https://astro.build/config
export default defineConfig({
	integrations: [tailwind()],
	markdown: {
		shikiConfig: {
			theme: 'github-dark',
			wrap: true,
		},
		rehypePlugins: [
			rehypeSlug,
			[
				rehypeAutolinkHeadings,
				{
					behavior: 'append',
					properties: {
						className: ['heading-anchor'],
						ariaLabel: 'Link to this section',
						tabIndex: -1,
					},
				},
			],
		],
	},
	vite: {
		build: {
			chunkSizeWarningLimit: 800,
		},
	},
})
