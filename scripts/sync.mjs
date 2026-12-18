// Copyright 2026 The Snello Programming Language. All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

// sync.mjs writes the content the site takes from other repositories,
// before every build: snello's specification, security policy and code
// of conduct, the Snello grammar of vscode-extension, and the brand's
// favicon. Each such page has one source, in its repository, and nothing
// written here is committed or edited. The book is not among them: it is
// the site's own. Nor are the design notes and the guides to
// contributing, which stay in snello, where a link to one goes.
//
// Each repository is taken at a reference, SNELLO_REF and VSCODE_REF,
// main unless named, by a shallow clone into .sources/; or from a local
// checkout that SNELLO_DIR or VSCODE_DIR names.
//
// Each Markdown file is parsed, and the page written from it changes the
// source only where it must, at the positions the parser gives:
// - the first-line heading becomes the page's title;
// - the page gets a description, the first sentence of its first
//   paragraph of prose;
// - each link to a file of snello goes to the page that file becomes,
//   or else to the file on GitHub;
// - each inline code that names a file or folder of snello becomes a
//   link to it, as a link would;
// - a Snello code block without a label (scripts/lib/blocks.mjs) is
//   labelled ignore: the site builds and runs the programs of its own
//   pages only, and shows a synced page's code as written.
// The code of a block, and every other character, is left as written.

import { execFileSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfmFromMarkdown } from 'mdast-util-gfm';
import { toString } from 'mdast-util-to-string';
import { gfm } from 'micromark-extension-gfm';
import { visitParents } from 'unist-util-visit-parents';
import { anchorsOf } from './lib/anchors.mjs';
import { labelOf } from './lib/blocks.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourcesDir = path.join(root, '.sources');
const docsDir = path.join(root, 'src', 'content', 'docs');
const generatedDir = path.join(root, 'src', 'generated');
const organization = 'https://github.com/snello-lang';

// descriptionMost is the longest description a page gets, in characters:
// what search engines show of one.
const descriptionMost = 160;

// The repositories the site is built from: where each is cloned from,
// the reference taken, and a local checkout that replaces the clone.
const repositories = {
	snello: { url: `${organization}/snello.git`, ref: process.env.SNELLO_REF || 'main', local: process.env.SNELLO_DIR },
	vscode: { url: `${organization}/vscode-extension.git`, ref: process.env.VSCODE_REF || 'main', local: process.env.VSCODE_DIR },
};

// The folders of snello that become sections of the site, and the
// pages they hold: each Markdown file of a folder, its README as the
// section's index.
// The design notes are not among them: they stay in snello, where a
// link to one goes.
const folders = [{ from: '_docs/spec', to: 'spec' }];

// The folders of snello whose pages the site writes itself: the site's
// book, in src/content/docs/book, began as snello's _docs/book. A link
// from a synced page to a file of such a folder goes to the site's page
// of the same name, when there is one.
const owned = [{ from: '_docs/book', to: 'book' }];

// The files of snello that become single pages, and where each goes.
const files = [
	{ from: 'SECURITY.md', to: 'community/security.md' },
	{ from: 'CODE_OF_CONDUCT.md', to: 'community/code-of-conduct.md' },
];

// What else is copied, from which repository, and where: the grammar
// the editor highlights Snello with, and the brand's favicon.
const assets = [
	{ repository: 'vscode', from: 'syntaxes/snello.tmLanguage.json', to: path.join(generatedDir, 'snello.tmLanguage.json') },
	{ repository: 'snello', from: '_docs/brand/favicon.svg', to: path.join(root, 'public', 'favicon.svg') },
];

main();

function main() {
	const checkouts = {};
	for (const [name, repository] of Object.entries(repositories)) {
		checkouts[name] = checkout(name, repository);
	}

	for (const folder of folders) {
		rmSync(path.join(docsDir, folder.to), { recursive: true, force: true });
	}

	for (const file of files) {
		rmSync(path.join(docsDir, file.to), { force: true });
	}

	// src/generated is shared: each asset below replaces its own file, and
	// what scripts/examples.mjs writes there stays.
	const pages = pagesOf(checkouts.snello);
	const written = [...pages.values()].filter((page) => !page.owned);
	for (const page of written) {
		writePage(page, pages, checkouts.snello);
	}

	for (const asset of assets) {
		mkdirSync(path.dirname(asset.to), { recursive: true });
		cpSync(path.join(checkouts[asset.repository].dir, asset.from), asset.to);
	}

	console.log(`sync: ${written.length} pages from snello at ${checkouts.snello.label}, the grammar from vscode-extension at ${checkouts.vscode.label}`);
}

// checkout returns the directory a repository is read from and the
// reference it is at: a local checkout when one is named, else a fresh
// shallow clone at the reference.
function checkout(name, repository) {
	if (repository.local) {
		return { dir: path.resolve(repository.local), ref: repository.ref, label: `${repository.local} (local)` };
	}

	const dir = path.join(sourcesDir, name);
	rmSync(dir, { recursive: true, force: true });
	mkdirSync(sourcesDir, { recursive: true });
	execFileSync('git', ['clone', '--quiet', '--depth', '1', '--branch', repository.ref, repository.url, dir], { stdio: 'inherit' });
	return { dir, ref: repository.ref, label: repository.ref };
}

// pagesOf maps each file of snello that becomes a page, by its path in
// the repository, to where it goes, the address it is served at and its
// title; and each chapter of an owned folder to the site's own page,
// which is not written here.
function pagesOf(snello) {
	const pages = new Map();
	// The site's own chapters are read from the site, as they are now, and
	// stand for the snello file of the same name, whether or not snello
	// still has it.
	for (const folder of owned) {
		const dir = path.join(docsDir, folder.to);
		pages.set(`${folder.from}/README.md`, { source: `${folder.from}/README.md`, route: routeOf(folder.to, 'index'), title: frontTitle(path.join(dir, 'index.md')), owned: true });
		for (const [chapter, anchors] of anchorsOf(dir, `/${folder.to}/`)) {
			const target = [path.join(dir, `${chapter}.md`), path.join(dir, chapter, 'index.md')].find((file) => existsSync(file));
			pages.set(`${folder.from}/${chapter}.md`, {
				source: `${folder.from}/${chapter}.md`,
				route: routeOf(folder.to, chapter),
				title: frontTitle(target),
				anchors,
				owned: true,
			});
		}
	}

	for (const folder of folders) {
		for (const name of readdirSync(path.join(snello.dir, folder.from)).sort()) {
			if (!name.endsWith('.md')) {
				continue;
			}

			const slug = slugOf(name);
			const source = `${folder.from}/${name}`;
			pages.set(source, { source, target: `${folder.to}/${slug}.md`, route: routeOf(folder.to, slug), title: titleOf(snello, source) });
		}
	}

	for (const file of files) {
		const [section, name] = file.to.slice(0, -'.md'.length).split('/');
		pages.set(file.from, { source: file.from, target: file.to, route: routeOf(section, name), title: titleOf(snello, file.from) });
	}

	return pages;
}

// slugOf is the name of the page a Markdown file becomes: index for a
// README, else its name in lower case.
function slugOf(name) {
	return name === 'README.md' ? 'index' : name.slice(0, -'.md'.length).toLowerCase();
}

// routeOf is the address of a page of a section.
function routeOf(section, slug) {
	return slug === 'index' ? `/${section}/` : `/${section}/${slug}/`;
}

// frontTitle is the title a page of the site's own names in its front
// matter.
function frontTitle(file) {
	const value = readFileSync(file, 'utf8').match(/^title: (.*)$/m)[1];
	return value.startsWith('"') ? JSON.parse(value) : value;
}

// parse reads Markdown as GitHub renders it, tables included, into a
// tree whose every node knows its place in the text.
function parse(text) {
	return fromMarkdown(text, { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] });
}

// titleOf is the title of a file of snello: its first block, when that
// is a heading of level 1, as text; else its file's name.
function titleOf(snello, source) {
	const first = parse(readFileSync(path.join(snello.dir, source), 'utf8')).children[0];
	return first?.type === 'heading' && first.depth === 1 ? toString(first) : path.basename(source, '.md');
}

// writePage writes one page. Its title is its first heading's, which the
// body then leaves out; its description is the first sentence of its
// first paragraph of prose; its edit link goes to the file on main of
// snello, where changes are made, whatever reference the site was built
// from; and its links and the paths named in its code are rewritten. A
// folder's README, the section's index, is labelled Contents in the
// sidebar.
function writePage(page, pages, snello) {
	const text = readFileSync(path.join(snello.dir, page.source), 'utf8');
	const tree = parse(text);
	const edits = [];
	const first = tree.children[0];
	if (first?.type === 'heading' && first.depth === 1) {
		let end = first.position.end.offset;
		while (text[end] === '\n') {
			end++;
		}

		edits.push({ start: first.position.start.offset, end, text: '' });
	}

	visitParents(tree, (node, ancestors) => {
		if (node.type === 'link' || node.type === 'image' || node.type === 'definition') {
			const destination = destinationOf(text, node);
			const address = destination && rewriteTarget(destination.raw, page, pages, snello);
			if (destination && address !== destination.raw) {
				edits.push({ start: destination.start, end: destination.end, text: address });
			}
		} else if (node.type === 'inlineCode' && !ancestors.some((ancestor) => ['link', 'linkReference', 'heading'].includes(ancestor.type))) {
			const link = codeLink(node.value, page, pages, snello);
			if (link) {
				edits.push({ start: node.position.start.offset, end: node.position.end.offset, text: link });
			}
		} else if (node.type === 'code' && node.lang === 'snello' && labelOf(node.meta) === 'run') {
			const fence = node.position.start.offset;
			const after = text.indexOf(node.lang, fence) + node.lang.length;
			edits.push({ start: after, end: after, text: ' ignore' });
		}
	});

	const body = applyEdits(text, edits);
	const front = [
		'---',
		`title: ${JSON.stringify(page.title)}`,
		`description: ${JSON.stringify(descriptionOf(body))}`,
		`editUrl: ${JSON.stringify(`${organization}/snello/edit/main/${page.source}`)}`,
		...(page.source.endsWith('/README.md') ? ['sidebar:', '  label: "Contents"'] : []),
		'---',
		'',
	].join('\n');
	const target = path.join(docsDir, page.target);
	mkdirSync(path.dirname(target), { recursive: true });
	writeFileSync(target, front + body);
}

// applyEdits replaces each edit's span of the text; the spans do not
// overlap.
function applyEdits(text, edits) {
	let out = text;
	for (const edit of [...edits].sort((a, b) => b.start - a.start)) {
		out = out.slice(0, edit.start) + edit.text + out.slice(edit.end);
	}

	return out;
}

// destinationOf finds, in the text, the destination of a link, an image
// or a link definition as written: where it begins and ends and its raw
// text. A destination in angle brackets is taken without them.
function destinationOf(text, node) {
	const { start, end } = node.position;
	let at;
	if (node.type === 'definition') {
		at = text.indexOf(']:', start.offset) + 2;
	} else {
		const afterText = node.children?.length ? node.children[node.children.length - 1].position.end.offset : start.offset + 1;
		at = text.indexOf('](', afterText) + 2;
	}

	if (at < 2 || at >= end.offset) {
		return null;
	}

	while (/\s/.test(text[at])) {
		at++;
	}

	if (text[at] === '<') {
		const close = text.indexOf('>', at);
		return { start: at + 1, end: close, raw: text.slice(at + 1, close) };
	}

	let stop = at;
	let depth = 0;
	while (stop < end.offset && !/\s/.test(text[stop])) {
		if (text[stop] === '(') {
			depth++;
		} else if (text[stop] === ')') {
			if (depth === 0) {
				break;
			}

			depth--;
		}

		stop++;
	}

	return { start: at, end: stop, raw: text.slice(at, stop) };
}

// rewriteTarget is the address a link of page points to on the site: the
// page a file of snello becomes, with its anchor; else the file or folder
// on GitHub at the reference read. An address with a scheme, an anchor
// alone, or a path from the site's root is left as written.
function rewriteTarget(target, page, pages, snello) {
	if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('#') || target.startsWith('/')) {
		return target;
	}

	const [pathPart, anchor] = splitAnchor(target);
	const resolved = path.posix.normalize(path.posix.join(path.posix.dirname(page.source), decodeURI(pathPart)));
	return hrefOf(addressOf(resolved, pages, snello, page), anchor, page);
}

// codeLink is the link that inline code becomes when it names a file or
// folder of snello: to the page the file becomes, the page's title the
// link's text; else to it on GitHub, its path from the root of the
// repository kept as code. Code that names nothing in snello gets none.
function codeLink(code, page, pages, snello) {
	const resolved = codePath(code, page, snello);
	if (resolved === null) {
		return null;
	}

	const [, anchor] = splitAnchor(code);
	const address = addressOf(resolved, pages, snello, page);
	const text = address.page ? address.page.title.replace(/[[\]\\]/g, '\\$&') : `\`${resolved}\``;
	return `[${text}](${hrefOf(address, anchor, page)})`;
}

// hrefOf is the link from page to an address with its anchor: for a
// chapter of the site's book, the page of the chapter that holds the
// anchor. An anchor no page of the chapter holds stops the sync, since
// the site's book changes apart from the page that links to it.
function hrefOf(address, anchor, page) {
	if (!anchor || !address.page?.anchors) {
		return address.href + anchor;
	}

	const href = address.page.anchors.get(anchor);
	if (!href) {
		throw new Error(`${page.source} links to ${address.page.source}${anchor}, a heading no page of the site's chapter has`);
	}

	return href;
}

// codePath is the path in snello that code names, or null when it names
// no file or folder there. A path relative to the page, beginning ./ or
// ../ or a Markdown file's bare name, is read from the page's folder and
// then from the root of the repository; any other path with a slash,
// from the root of the repository. Code without a letter or a digit, an
// operator such as / or //, names no file.
function codePath(code, page, snello) {
	if (!/[A-Za-z0-9]/.test(code) || /\s/.test(code)) {
		return null;
	}

	const [pathPart] = splitAnchor(code);
	const relative = pathPart.startsWith('./') || pathPart.startsWith('../') || (!pathPart.includes('/') && pathPart.endsWith('.md'));
	if (!relative && !pathPart.includes('/')) {
		return null;
	}

	const bases = relative ? [path.posix.dirname(page.source), ''] : [''];
	for (const base of bases) {
		const resolved = path.posix.normalize(path.posix.join(base, pathPart)).replace(/\/$/, '');
		if (resolved !== '' && resolved !== '.' && !resolved.startsWith('..') && existsSync(path.join(snello.dir, resolved))) {
			return pathPart.endsWith('/') ? `${resolved}/` : resolved;
		}
	}

	return null;
}

// addressOf is where a path of snello, linked from page, is read on the
// site: the page a file becomes, or the page a folder's README becomes,
// with that page; else the file or folder on GitHub at the reference
// read. A file of an owned folder the site has no chapter for stops the
// sync: the link would lead to a copy the site no longer follows.
function addressOf(resolved, pages, snello, from) {
	const bare = resolved.replace(/\/$/, '');
	const page = pages.get(bare) ?? pages.get(`${bare}/README.md`);
	if (page) {
		return { href: page.route, page };
	}

	if (owned.some((folder) => bare.startsWith(`${folder.from}/`))) {
		throw new Error(`${from.source} links to ${bare}, which is no chapter of the site's book`);
	}

	const onDisk = path.join(snello.dir, bare);
	const kind = existsSync(onDisk) && statSync(onDisk).isDirectory() ? 'tree' : 'blob';
	return { href: `${organization}/snello/${kind}/${snello.ref}/${bare}` };
}

// splitAnchor splits an address into its path and its anchor, the
// anchor beginning with # or empty.
function splitAnchor(address) {
	const hash = address.indexOf('#');
	return hash >= 0 ? [address.slice(0, hash), address.slice(hash)] : [address, ''];
}

// descriptionOf is a page's description: the first sentence of its first
// paragraph, past a "Status:" line, as plain text, cut at a word to at
// most descriptionMost characters.
function descriptionOf(body) {
	const paragraph = parse(body).children.find((node) => node.type === 'paragraph' && !toString(node).startsWith('Status:'));
	const text = paragraph ? toString(paragraph).replace(/\s+/g, ' ').trim() : '';
	const sentence = text.match(/^.*?[.!?](?=\s|$)/)?.[0] ?? text;
	if (sentence.length <= descriptionMost) {
		return sentence;
	}

	const cut = sentence.slice(0, descriptionMost - 1);
	return `${cut.slice(0, cut.lastIndexOf(' '))}…`;
}
