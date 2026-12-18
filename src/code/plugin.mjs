// Copyright 2026 The Snello Programming Language. All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

// The Expressive Code plugin that shows a Snello block as
// scripts/lib/blocks.mjs defines it, with what scripts/examples.mjs
// recorded when it built and ran the block's program:
// - hidden lines are in the code, out of sight until Show all;
// - a note's name is a button, whose text shows under the code;
// - Run shows the program's output, or the compiler's message, and Apply
//   fix the compiler's fix in the code and the output it gives; Run tests
//   shows what snello test prints for a test file; Close puts the block
//   back as the page showed it;
// - Go shows the go compare block beside the program (compare.mjs).
// A block that is built and has no record fails the build: the page would
// show a program no compiler has seen.

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { definePlugin, ExpressiveCodeAnnotation } from '@astrojs/starlight/expressive-code';
import { h } from '@astrojs/starlight/expressive-code/hast';
import { argsOf, comparesOf, hasWord, isTest, keyOf, labelOf, linesOf, nameOf, programOf } from '../../scripts/lib/blocks.mjs';
import { comparedWord } from './compare.mjs';

// Read from the project's root, where every npm script runs: the Code
// component runs this file bundled elsewhere, where import.meta.url is not
// the file's own.
const recordFile = path.resolve('src/generated/examples.json');
const client = readFileSync(path.resolve('src/code/client.js'), 'utf8');
const styles = readFileSync(path.resolve('src/code/plugin.css'), 'utf8');

const goTitle = 'The same program in Go';

/** The plugin, with the records examples.mjs wrote. */
export function snelloBlocks() {
	const records = existsSync(recordFile) ? JSON.parse(readFileSync(recordFile, 'utf8')).programs : {};
	const blocks = new WeakMap();

	return definePlugin({
		name: 'snello-blocks',
		baseStyles: styles,
		jsModules: [client],
		hooks: {
			preprocessMetadata({ codeBlock }) {
				if (codeBlock.language === 'go' && comparesOf(codeBlock.meta)) {
					codeBlock.props.title ??= goTitle;
					return;
				}
				if (codeBlock.language !== 'snello') return;

				const label = labelOf(codeBlock.meta);
				const name = nameOf(codeBlock.meta);
				const lines = linesOf(codeBlock.code);
				const block = { label, lines, compared: hasWord(codeBlock.meta, comparedWord) };
				if (label === 'ignore' && lines.some((line) => line.hidden)) {
					throw new Error('a piece marked ignore has no bar, so no Show all lines: it cannot hide lines');
				}
				if (label !== 'ignore') {
					codeBlock.props.title ??= name;
					const key = keyOf(label, name, programOf(codeBlock.code), ...argsOf(codeBlock.meta));
					block.record = records[key];
					if (!block.record) {
						throw new Error(`the program ${name} has no record from scripts/examples.mjs: run npm run examples, which builds and runs it`);
					}
				}
				blocks.set(codeBlock, block);
			},

			preprocessCode({ codeBlock }) {
				const block = blocks.get(codeBlock);
				if (!block) return;
				// From the last line, so that each index stays where it was.
				const raw = codeBlock.getLines();
				for (let i = raw.length - 1; i >= 0; i--) {
					const text = raw[i].text;
					if (text.startsWith('#> ')) codeBlock.deleteLine(i);
					else if (text === '#' || text.startsWith('# ')) raw[i].editText(0, Math.min(2, text.length), '');
					else if (text.startsWith('##')) raw[i].editText(0, 1, '');
				}
			},

			annotateCode({ codeBlock }) {
				const block = blocks.get(codeBlock);
				if (!block) return;
				const lines = codeBlock.getLines();
				block.lines.forEach((line, i) => {
					for (const note of line.notes) {
						lines[i].addAnnotation(new NoteAnnotation(note));
					}
				});
				for (const edit of block.record?.fix?.edits ?? []) {
					lines[edit.range.start.line].addAnnotation(fixAnnotation(lines, edit));
				}
			},

			postprocessRenderedLine({ codeBlock, lineIndex, renderData }) {
				if (blocks.get(codeBlock)?.lines[lineIndex].hidden) addClass(renderData.lineAst, 'sn-hidden');
			},

			postprocessRenderedBlock({ codeBlock, renderData }) {
				const block = blocks.get(codeBlock);
				if (!block) return;
				const figure = renderData.blockAst;
				const buttons = buttonsOf(block);
				if (buttons.length > 0) {
					const header = figure.children.find((node) => node.tagName === 'figcaption');
					if (!header) throw new Error('a block with buttons has no bar to hold them');
					header.children.push(h('span', { className: ['sn-toolbar'] }, buttons));
				}
				if (block.lines.some((line) => line.notes.length > 0)) {
					figure.children.push(
						h('div', { className: ['sn-notes'], 'aria-live': 'polite' }, [
							h('span', { className: ['sn-note-text'] }, 'Point at a marked name, or move to it with Tab, to read its note.'),
						]),
					);
				}
				if (block.record && block.label !== 'no_run') figure.children.push(resultsOf(block.record));
			},
		},
	});
}

/** The buttons of a block's bar: Show all, Go, Apply fix, Run. */
function buttonsOf(block) {
	const buttons = [];
	if (block.lines.some((line) => line.hidden)) {
		buttons.push(button('sn-show-all', 'Show all lines', { 'aria-pressed': 'false' }));
	}
	if (block.compared) buttons.push(button('sn-show-go', 'Go', { 'aria-pressed': 'false', 'aria-label': 'Show the Go version' }));
	if (block.record?.fix) buttons.push(button('sn-apply-fix', 'Apply fix', { title: block.record.fix.title }));
	if (block.record && block.label !== 'no_run') buttons.push(button('sn-run', isTest(block.label) ? 'Run tests' : 'Run'));
	return buttons;
}

function button(name, text, properties = {}) {
	return h('button', { type: 'button', className: ['sn-button', name], ...properties }, text);
}

/**
 * What Run and Apply fix show: the output, or the message and the fixed
 * output; a button that closes them, and a line that tells a screen
 * reader what was shown.
 */
function resultsOf(record) {
	const panels =
		record.label === 'compile_fail'
			? [panel('sn-message', 'The compiler refuses the program', messageOf(record.message.trimEnd()))]
			: [panel('sn-output', isTest(record.label) ? 'What snello test prints' : 'Output', record.output.trimEnd())];
	if (record.fix) panels.push(panel('sn-fixed', 'Output, with the fix applied', record.fix.output.trimEnd()));
	const close = button('sn-close', '×', { 'aria-label': 'Close the results' });
	const status = h('span', { className: ['sn-status'], role: 'status' });
	return h('div', { className: ['sn-results'] }, [close, ...panels, status]);
}

function panel(name, label, content) {
	return h('div', { className: ['sn-panel', name] }, [h('div', { className: ['sn-panel-label'] }, label), h('pre', content.length > 0 ? content : '(no output)')]);
}

/**
 * The compiler's message, its parts marked: the headline, the marks under
 * the code and the labels of the lines that say why and how to fix it.
 */
function messageOf(message) {
	return message.split('\n').flatMap((line, i) => {
		const nodes = i === 0 ? [h('span', { className: ['sn-headline'] }, line)] : marked(line);
		return [...nodes, '\n'];
	});
}

function marked(line) {
	const label = /^(\s*)(fix:|or:|why:|write:)(.*)$/.exec(line);
	if (label) return [label[1], h('span', { className: ['sn-label'] }, label[2]), label[3]];
	const mark = /^(\s*\|\s*)([\^\-+]+)(.*)$/.exec(line);
	if (mark) {
		const kind = { '^': 'sn-at', '-': 'sn-why', '+': 'sn-add' }[mark[2][0]];
		return [mark[1], h('span', { className: [kind] }, mark[2] + mark[3])];
	}
	return [line];
}

/** A note: its name as a button, with the note's text. */
class NoteAnnotation extends ExpressiveCodeAnnotation {
	constructor(note) {
		super({ inlineRange: { columnStart: note.at, columnEnd: note.at + note.word.length } });
		this.text = note.text;
	}

	render({ nodesToTransform }) {
		return nodesToTransform.map((node) => h('button', { type: 'button', className: ['sn-note'], 'data-note': this.text }, node));
	}
}

/**
 * The compiler's edit on one line, shown only once the fix is applied: the
 * text it replaces marked as removed, the text it writes as inserted. The
 * edit is cut to the characters that change.
 */
function fixAnnotation(lines, edit) {
	const { start, end } = edit.range;
	if (start.line !== end.line || edit.newText.includes('\n')) {
		throw new Error(`a fix that changes more than one line cannot be shown in the code: ${JSON.stringify(edit)}`);
	}
	const text = lines[start.line].text;
	let from = start.character;
	let to = end.character;
	let written = edit.newText;
	while (from < to && written && text[from] === written[0]) [from, written] = [from + 1, written.slice(1)];
	while (from < to && written && text[to - 1] === written.at(-1)) [to, written] = [to - 1, written.slice(0, -1)];

	// An insertion marks the character after it, or before it at the end
	// of a line, since a range must hold at least one.
	const inserts = from === to;
	const before = inserts && from < text.length;
	const range = inserts ? (before ? { columnStart: from, columnEnd: from + 1 } : { columnStart: from - 1, columnEnd: from }) : { columnStart: from, columnEnd: to };
	return new FixAnnotation(range, written, inserts, before);
}

class FixAnnotation extends ExpressiveCodeAnnotation {
	constructor(inlineRange, written, inserts, before) {
		super({ inlineRange, renderPhase: 'latest' });
		Object.assign(this, { written, inserts, before });
	}

	render({ nodesToTransform }) {
		const added = h('span', { className: ['sn-new'] }, this.written);
		return nodesToTransform.map((node, i) => {
			const last = i === nodesToTransform.length - 1;
			if (this.inserts) {
				if (this.before && i === 0) return h('span', [added, node]);
				return !this.before && last ? h('span', [node, added]) : node;
			}
			const removed = h('span', { className: ['sn-old'] }, node);
			return last ? h('span', [removed, added]) : removed;
		});
	}
}

function addClass(node, name) {
	node.properties.className = [...(node.properties.className ?? []), name];
}
