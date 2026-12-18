// Copyright 2026 The Snello Programming Language. All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightLinksValidator from 'starlight-links-validator';
import { books } from './src/books.ts';
import { satteri } from '@astrojs/markdown-satteri';
import { compare } from './src/code/compare.mjs';

export default defineConfig({
	site: 'https://snello-lang.org',
	// Code blocks are set up in ec.config.mjs; compare pairs a program
	// with its Go version.
	markdown: { processor: satteri({ mdastPlugins: [compare] }) },
	// The dev server watches the site's sources only: .sources/ holds the
	// clones sync reads, thousands of files no page imports, and .cache/
	// what the examples build keeps.
	vite: { server: { watch: { ignored: ['**/.sources/**', '**/.cache/**'] } } },
	integrations: [
		starlight({
			title: 'Snello',
			description:
				'Snello is a compiled language with Go’s syntax and memory safety without a garbage collector.',
			favicon: '/favicon.svg',
			social: [{ icon: 'github', label: 'GitHub', href: 'https://github.com/snello-lang/snello' }],
			editLink: { baseUrl: 'https://github.com/snello-lang/docsite/edit/main/' },
			routeMiddleware: './src/route-middleware.ts',
			customCss: ['@fontsource-variable/inter', '@fontsource/ibm-plex-mono/400.css', '@fontsource/ibm-plex-mono/600.css', './src/styles/brand.css', './src/styles/book.css', './src/styles/home.css'],
			plugins: [starlightLinksValidator()],
			// A group per book (src/books.ts); src/route-middleware.ts shows a
			// chapter the group of its own book only.
			sidebar: books.map((book) => ({ label: book.short, items: [{ autogenerate: { directory: book.folder } }] })),
			components: {
				Header: './src/components/Header.astro',
				MobileMenuToggle: './src/components/MobileMenuToggle.astro',
				Pagination: './src/components/Pagination.astro',
				PageTitle: './src/components/PageTitle.astro',
				Sidebar: './src/components/Sidebar.astro',
				ThemeSelect: './src/components/ThemeSelect.astro',
			},
		}),
	],
});
