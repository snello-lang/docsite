// Copyright 2026 The Snello Programming Language. All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

// The site's books and its pages. A book is a folder of chapters read in
// order: its page shows the chapter list beside the text, the book's title
// in the bar, and arrows to the chapters before and after, all within the
// book. Every other page is a page of the site, under the site's bar and
// without a chapter list.

/** A book: the folder its chapters are in, and its title in the bar. */
export interface Book {
	folder: string;
	title: string;
	/** The name of the book in the site's bar and the book list. */
	short: string;
}

export const books: Book[] = [
	{ folder: 'book', title: 'The Snello Programming Language', short: 'Book' },
	{ folder: 'spec', title: 'The Snello Specification', short: 'Specification' },
];

/** The site's own pages that its bar links to, after the books. */
export const sitePages = [
	{ href: '/install/', label: 'Install' },
	{ href: '/community/', label: 'Community' },
];

export const repository = 'https://github.com/snello-lang/snello';

/** The book a page belongs to, by its id, or undefined for a site page. */
export function bookOf(id: string): Book | undefined {
	const folder = id.split('/')[0];
	return books.find((book) => book.folder === folder);
}

/** The address of a book's first page, its contents. */
export function hrefOf(book: Book): string {
	return `/${book.folder}/`;
}
