// Copyright 2026 The Snello Programming Language. All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

// Shapes each page's route data to the site's layout (src/books.ts). A
// page of a book lists that book's chapters only, with the sections of
// the chapter it is in beneath that chapter, links to the pages before
// and after it within the book, and has no list of its own headings
// beside the text. A page of the site has no chapter list. A chapter is
// a page, /book/06-borrows/, and its sections the pages under it,
// /book/06-borrows/01-a-first-borrow/.
//
// Every page of documentation also carries the note that the site
// documents snello's main branch, which is ahead of the latest release:
// a page can describe what no release has yet. The note goes once the
// site publishes a version per release. The home page documents nothing,
// and has none.
import { defineRouteMiddleware } from '@astrojs/starlight/route-data';
import { bookOf } from './books';

type Route = App.Locals['starlightRoute'];
type Entry = Route['sidebar'][number];
type Link = Extract<Entry, { type: 'link' }>;

const banner =
	'This documentation follows Snello’s <code>main</code> branch, which is ahead of the latest <a href="https://github.com/snello-lang/snello/releases">release</a>.';

export const onRequest = defineRouteMiddleware((context) => {
	const route = context.locals.starlightRoute;
	if (route.id !== '') route.entry.data.banner ??= { content: banner };
	route.toc = undefined;

	const book = bookOf(route.entry.id);
	const group = book && route.sidebar.find((entry) => entry.type === 'group' && linksOf([entry]).some((link) => link.isCurrent));
	if (!group) {
		route.hasSidebar = false;
		route.sidebar = [];
		route.pagination = { prev: undefined, next: undefined };
		return;
	}

	const pages = linksOf([group]);
	const at = pages.findIndex((link) => link.isCurrent);
	const chapter = chapterOf(pages[at].href);
	route.sidebar = pages.filter((link) => !isSection(link.href) || chapterOf(link.href) === chapter);
	for (const link of route.sidebar) {
		if (isSection(link.href)) link.attrs = { ...link.attrs, 'data-section': '' };
	}
	route.pagination = { prev: pages[at - 1], next: pages[at + 1] };
});

/** The address of the chapter a page's address is in. */
function chapterOf(href: string): string {
	return href.split('/').slice(0, 3).join('/') + '/';
}

/** Whether a page's address is a section's, under its chapter's. */
function isSection(href: string): boolean {
	return href.split('/').filter(Boolean).length > 2;
}

/** The links of entries and of the groups within them, in order. */
function linksOf(entries: Entry[]): Link[] {
	return entries.flatMap((entry) => (entry.type === 'link' ? [entry] : linksOf(entry.entries)));
}
