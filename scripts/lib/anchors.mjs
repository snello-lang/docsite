// Copyright 2026 The Snello Programming Language. All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

// Where each heading of a book's chapter is read. A chapter is a page,
// 06-borrows.md, or a folder of pages, 06-borrows/ with its index.md and
// a page for each section. A link to a chapter with an anchor goes to
// the page whose heading the anchor names, whichever page of the chapter
// that is, and a link to a section's own heading goes to the section's
// page, whose title the heading became. Anchors are made as the Markdown
// processor makes headings' ids: github-slugger over each heading's
// text, one slugger a page.

import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import GithubSlugger from 'github-slugger';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfmFromMarkdown } from 'mdast-util-gfm';
import { toString } from 'mdast-util-to-string';
import { gfm } from 'micromark-extension-gfm';
import { visitParents } from 'unist-util-visit-parents';

/**
 * The chapters of the book in folder, served under route, by name: for
 * each, where every anchor of the chapter is read, '#slug' to the
 * address of the page with its anchor.
 */
export function anchorsOf(folder, route) {
	const chapters = new Map();
	for (const name of readdirSync(folder).sort()) {
		const at = path.join(folder, name);
		const chapter = name.replace(/\.md$/, '');
		const anchors = new Map();
		if (statSync(at).isDirectory()) {
			for (const page of readdirSync(at).filter((file) => file.endsWith('.md'))) {
				const slug = page === 'index.md' ? '' : `${page.slice(0, -'.md'.length)}/`;
				add(anchors, path.join(at, page), `${route}${chapter}/${slug}`);
			}
		} else if (name.endsWith('.md') && name !== 'index.md') {
			add(anchors, at, `${route}${chapter}/`);
		}
		if (anchors.size > 0) chapters.set(chapter, anchors);
	}
	return chapters;
}

/**
 * Adds the anchors of the page in file, served at address, to anchors:
 * its headings, and for a section the heading its title was.
 */
function add(anchors, file, address) {
	const text = readFileSync(file, 'utf8');
	const front = text.match(/^---\n[\s\S]*?\n---\n/)?.[0] ?? '';
	const section = /^title: "(?:[A-Z0-9]+)\.\d+\. (.*)"$/m.exec(front);
	if (section) anchors.set(`#${new GithubSlugger().slug(JSON.parse(`"${section[1]}"`))}`, address);

	const slugger = new GithubSlugger();
	const tree = fromMarkdown(text.slice(front.length), { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] });
	visitParents(tree, 'heading', (node) => {
		const slug = slugger.slug(toString(node));
		anchors.set(`#${slug}`, `${address}#${slug}`);
	});
}
