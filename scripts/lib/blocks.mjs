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
//	test          a test file: snello test runs it, its tests must pass,
//	              and Run shows what snello test prints
//	test_fail     a test file whose tests fail, run the same way, to show
//	              what a failure prints
//	ignore        a piece of a program, shown and neither built nor run
//
// and an optional title="name.snello", the file's name in the compiler's
// messages and above the code; main.snello when not given, and
// main_test.snello for a test file, whose name ends in _test.snello. A
// test file may carry args="-run ^$ -bench .", the flags snello test is
// given, which the record is kept under too. A go block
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

const labels = ['no_run', 'compile_fail', 'test', 'test_fail', 'ignore'];

const hiddenMark = '# ';
const noteMark = '#> ';
const defaultName = 'main.snello';
const defaultTestName = 'main_test.snello';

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
	const named = /(?:^|\s)title="([^"]+)"/.exec(meta ?? '')?.[1];
	if (!isTest(labelOf(meta))) return named ?? defaultName;
	if (named && !named.endsWith('_test.snello')) throw new Error(`a test file's name ends in _test.snello, not ${named}`);
	return named ?? defaultTestName;
}

/**
 * The flags snello test is given for a test block with the meta string
 * meta, split on spaces, with no quoting. It throws on args= given to a
 * block that is no test file, which nothing would pass them to.
 */
export function argsOf(meta) {
	const given = /(?:^|\s)args="([^"]*)"/.exec(meta ?? '')?.[1];
	if (given === undefined) return [];
	if (!isTest(labelOf(meta))) throw new Error('args= gives snello test its flags, and only a test or test_fail block is run by it');
	return given.split(/\s+/).filter(Boolean);
}

/** Whether a block with the label is a test file, which snello test runs. */
export function isTest(label) {
	return label === 'test' || label === 'test_fail';
}

/**
 * Output with what snello test measures as placeholders: a benchmark's
 * count and time per operation, with the padding their widths change,
 * a test's duration, (0.00s), and the summary line's, 0.001s. They differ
 * from run to run and from machine to machine; the rest, a benchmark's
 * bytes and allocations per operation among it, does not, and stays as
 * printed.
 */
export function withoutTimings(output) {
	return output
		.replace(/^(Benchmark\S*)\s+\d+\s+[\d.]+ ns\/op/gm, '$1 N N ns/op')
		.replace(/\(\d+\.\d{2}s\)$/gm, '(Ns)')
		.replace(/\t\d+\.\d{3}s$/gm, '\tNs');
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
