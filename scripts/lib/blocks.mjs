// Copyright 2026 The Snello Programming Language. All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

// The form of a Snello code block in the site's Markdown, read the same
// way by scripts/examples.mjs, which compiles and runs each program, and
// by the code block plugin (src/code/plugin.mjs), which shows it.
//
// A block is fenced as snello, with at most one label after the name:
//
//	(none)        a whole program: it is run, and Run shows its output
//	no_run        a whole program that is built but not run
//	compile_fail  a whole program the compiler refuses; Run shows why
//	ignore        a piece of a program, shown and neither built nor run
//
// and an optional title="name.snello", the file's name in the compiler's
// messages and above the code; main.snello when not given. A go block
// labelled compare, right after a program, is the same program in Go: it
// is run too, and its output must be the program's.
//
// Within a block, a line that begins with "# ", or is "#" alone, belongs
// to the program but is hidden until the reader shows every line. A line
// that begins with "#> " is a note on the line above it, written
// "#> name: text": the first name of that line, as a whole word, explains
// itself with the text. "##" at the start of a line is a line of the
// program that begins with "#".

import { createHash } from 'node:crypto';

export const labels = ['no_run', 'compile_fail', 'ignore'];

const hiddenMark = '# ';
const noteMark = '#> ';
const defaultName = 'main.snello';

/**
 * The label of a block with the meta string meta: "run" when it has
 * none. It throws when there is more than one.
 */
export function labelOf(meta) {
	const found = words(meta).filter((word) => labels.includes(word));
	if (found.length > 1) throw new Error(`a block has one label at most, not ${found.join(' and ')}`);
	return found[0] ?? 'run';
}

/** Whether a go block with the meta string meta is a comparison. */
export function comparesOf(meta) {
	return hasWord(meta, 'compare');
}

/** Whether the meta string meta holds word, outside quotes. */
export function hasWord(meta, word) {
	return words(meta).includes(word);
}

/** The file name a block with the meta string meta is compiled under. */
export function nameOf(meta) {
	return /(?:^|\s)title="([^"]+)"/.exec(meta ?? '')?.[1] ?? defaultName;
}

/**
 * The lines of a block's text: each with its text as the program has
 * it, whether it is hidden, and its notes. It throws on a note that
 * names no word of its line.
 */
export function linesOf(code) {
	const lines = [];
	for (const raw of normalized(code).split('\n')) {
		if (raw.startsWith(noteMark)) {
			const line = lines.at(-1);
			const note = /^([^:\s]+):\s+(.+)$/.exec(raw.slice(noteMark.length));
			if (!line || !note) throw new Error(`a note is "#> name: text" under a line of the program: ${raw}`);
			const at = wordAt(line.text, note[1]);
			if (at < 0) throw new Error(`a note names ${note[1]}, which is not a word of the line above it: ${line.text}`);
			line.notes.push({ word: note[1], at, text: note[2] });
			continue;
		}

		if (raw === '#' || raw.startsWith(hiddenMark)) {
			lines.push({ text: raw.slice(hiddenMark.length), hidden: true, notes: [] });
			continue;
		}

		lines.push({ text: raw.startsWith('##') ? raw.slice(1) : raw, hidden: false, notes: [] });
	}

	return lines;
}

/** The program a block's text holds: every line but the notes. */
export function programOf(code) {
	return linesOf(code).map((line) => line.text).join('\n') + '\n';
}

/**
 * The key a block is run and looked up under, from its parts: its label,
 * its file name and its program, so that a block that changes any of them
 * is run again.
 */
export function keyOf(...parts) {
	return createHash('sha256').update(parts.join('\0')).digest('hex').slice(0, 20);
}

/**
 * code as the page shows it: each line without its trailing spaces, and
 * no blank line at the start or the end. The renderer receives a block's
 * code this way, so the program run is the program shown.
 */
function normalized(code) {
	const lines = code.split('\n').map((line) => line.trimEnd());
	while (lines.length > 0 && lines[0] === '') lines.shift();
	while (lines.length > 0 && lines.at(-1) === '') lines.pop();
	return lines.join('\n');
}

/** The column where word stands as a whole word in text, or -1. */
function wordAt(text, word) {
	const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	return new RegExp(`(?<![\\w])${escaped}(?![\\w])`).exec(text)?.index ?? -1;
}

/** The words of a meta string, outside quotes. */
function words(meta) {
	return (meta ?? '').replace(/"[^"]*"/g, '').split(/\s+/).filter(Boolean);
}
