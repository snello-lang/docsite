// Copyright 2026 The Snello Programming Language. All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

// examples.mjs builds and runs every Snello program the site's pages
// show, before every build, with a compiler built from snello's main,
// and writes what each did to src/generated/examples.json, where the
// code block plugin (src/code/plugin.mjs) finds it. The form of a block
// is in scripts/lib/blocks.mjs. For each block:
// - a program is built and run, and must end with status 0: Run shows
//   its output;
// - a no_run program must build;
// - a test file must pass snello test, and a test_fail file must fail
//   it, by a test; Run shows what snello test prints;
// - a compile_fail program must be refused: Run shows the compiler's
//   message. When the compiler offers a fix for its first error, the
//   language server gives its preferred one, which is applied and the
//   program run again: Apply fix shows the change and that output;
// - a go compare block after a program is run with go, and must print
//   what the program printed;
// - a text block right after a program, or after its go compare, shows
//   what the program prints, or the compiler's message, and must be it.
// A block that breaks its rule fails the build, with every such block
// named.
//
// Given paths, `node scripts/examples.mjs src/content/docs/book/08-option-result`,
// it checks the blocks under them only and writes no record: a check of
// the pages one is editing. The record is written by a run over every page.
//
// The compiler is the one SNELLO names, or else one built with go from
// the clone of snello that scripts/sync.mjs makes, or the checkout
// SNELLO_DIR names; go rebuilds only what changed. What a block did is
// kept in .cache/examples/ under the block and the compiler's own bytes,
// so a build runs only the blocks that changed, and every block again
// when the compiler does.

import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { cpus, tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { fromMarkdown } from 'mdast-util-from-markdown';
import { gfmFromMarkdown } from 'mdast-util-gfm';
import { gfm } from 'micromark-extension-gfm';
import { visitParents } from 'unist-util-visit-parents';
import { argsOf, comparesOf, isTest, keyOf, labelOf, nameOf, programOf, withoutTimings } from './lib/blocks.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const docsDirectory = path.join(root, 'src', 'content', 'docs');
const cacheDirectory = path.join(root, '.cache');
const recordFile = path.join(root, 'src', 'generated', 'examples.json');
const snelloSource = process.env.SNELLO_DIR || path.join(root, '.sources', 'snello');

// How long a build, a run or an answer of the language server may take,
// in milliseconds, and how much memory the processes of one may hold, in
// kilobytes, before they are stopped: a book's program needs a fraction
// of either.
const timeLimit = 120_000;
const memoryLimit = 2 * 1024 * 1024;
const memoryPoll = 500;

// How many programs are built at once: clang's link-time optimization
// takes a few hundred megabytes for each.
const parallel = Math.max(1, Math.min(4, cpus().length));

// The severity of an error in the language server protocol.
const errorSeverity = 1;

// The language version a test file's module names, as snello's examples
// name it.
const languageVersion = '0.1.0';

async function main() {
	const snello = compiler();
	const version = execFileSync(snello, ['version'], { encoding: 'utf8' }).trim();
	const compilerKey = createHash('sha256').update(readFileSync(snello)).digest('hex');
	const only = process.argv.slice(2).map((given) => path.resolve(given));
	const failures = [];
	const blocks = blocksOf(docsDirectory, failures, only);
	const results = {};

	await inParallel(blocks, async (block) => {
		const cached = path.join(cacheDirectory, 'examples', keyOf(compilerKey, block.key, block.go ?? '') + '.json');
		const known = readCached(cached);
		if (known) {
			results[block.key] = known;
			return;
		}

		try {
			const result = await runBlock(snello, block);
			writeAtomically(cached, JSON.stringify(result));
			results[block.key] = result;
		} catch (error) {
			failures.push(`${block.where}: ${error.message}`);
		}
	});

	for (const block of blocks) {
		if (block.shown === undefined) continue;
		const result = results[block.key];
		if (block.label === 'no_run') {
			failures.push(`${block.where}: a no_run program is not run, so the text block under it shows nothing it printed`);
			continue;
		}
		const printed = result?.message ?? result?.output;
		const comparable = isTest(block.label) ? withoutTimings : (text) => text;
		if (printed !== undefined && comparable(block.shown.trimEnd()) !== comparable(printed.trimEnd())) {
			failures.push(`${block.where}: the block under the program shows\n${block.shown}\nwhere the program prints\n${printed}`);
		}
	}

	if (failures.length > 0) {
		const ordered = failures.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
		console.error(`examples: ${failures.length} blocks break their rule\n\n${ordered.join('\n\n')}`);
		process.exit(1);
	}

	if (only.length > 0) {
		console.log(`examples: ${blocks.length} programs under ${process.argv.slice(2).join(', ')} keep their rules, built with ${version}`);
		return;
	}
	writeAtomically(recordFile, JSON.stringify({ compiler: version, programs: sorted(results) }, null, '\t') + '\n');
	console.log(`examples: ${blocks.length} programs built with ${version}`);
}

/** The compiler: SNELLO, or one go builds from snello's source. */
function compiler() {
	if (process.env.SNELLO) return process.env.SNELLO;
	const built = path.join(cacheDirectory, 'snello', 'snello');
	execFileSync('go', ['build', '-o', built, './cmd/snello'], { cwd: snelloSource, stdio: 'inherit' });
	return built;
}

/**
 * Every Snello block of the pages under directory that is built, or of
 * those under the paths only names when it names some. A block whose form
 * is wrong is added to failures, with where it is.
 */
function blocksOf(directory, failures, only) {
	const blocks = [];
	const wanted = (file) => only.length === 0 || only.some((given) => file === given || file.startsWith(given + path.sep));
	for (const entry of readdirSync(directory, { recursive: true, withFileTypes: true })) {
		if (!entry.isFile() || !/\.mdx?$/.test(entry.name)) continue;
		const file = path.join(entry.parentPath, entry.name);
		if (!wanted(file)) continue;
		// An MDX page's fenced blocks parse as Markdown's do.
		const tree = fromMarkdown(readFileSync(file, 'utf8'), { extensions: [gfm()], mdastExtensions: [gfmFromMarkdown()] });

		visitParents(tree, 'code', (node, parents) => {
			const where = `${path.relative(root, file)}:${node.position.start.line}`;
			try {
				const block = blockOf(node, parents.at(-1).children);
				if (block) blocks.push({ where, file, ...block });
			} catch (error) {
				failures.push(`${where}: ${error.message}`);
			}
		});
	}

	return blocks;
}

/** The block a code node is, among its siblings, or undefined when it is not built. */
function blockOf(node, siblings) {
	if (node.lang === 'go' && comparesOf(node.meta)) {
		const before = siblings[siblings.indexOf(node) - 1];
		if (before?.type !== 'code' || before.lang !== 'snello' || labelOf(before.meta) !== 'run') {
			throw new Error('a go compare block follows a snello program');
		}
		return undefined;
	}

	if (node.lang !== 'snello') return undefined;
	const label = labelOf(node.meta);
	if (label === 'ignore') return undefined;

	const name = nameOf(node.meta);
	const program = programOf(node.value);
	let next = siblings.indexOf(node) + 1;
	const compared = siblings[next]?.type === 'code' && siblings[next].lang === 'go' && comparesOf(siblings[next].meta);
	const go = compared ? programOf(siblings[next++].value) : undefined;
	const shown = siblings[next]?.type === 'code' && siblings[next].lang === 'text' ? siblings[next].value : undefined;
	const args = argsOf(node.meta);
	return { label, name, program, go, shown, args, key: keyOf(label, name, program, ...args) };
}

/** What a block did, by its label; it throws when it breaks its rule. */
async function runBlock(snello, block) {
	const directory = mkdtempSync(path.join(tmpdir(), 'snello-example-'));
	try {
		writeFileSync(path.join(directory, block.name), block.program);
		if (isTest(block.label)) return await runTests(snello, directory, block);
		const built = await build(snello, directory, block.name);
		const result = { name: block.name, label: block.label };

		if (block.label === 'compile_fail') {
			if (built.code === 0) throw new Error('a compile_fail program builds');
			result.message = built.stdout + built.stderr;
			const fix = await preferredFix(snello, directory, block.name, block.program);
			if (fix) {
				const what = 'the program with the compiler’s fix';
				writeFileSync(path.join(directory, block.name), fix.program);
				const fixed = await build(snello, directory, block.name);
				if (fixed.code !== 0) throw new Error(`${what} does not build:\n${fixed.stdout}${fixed.stderr}`);
				result.fix = { title: fix.title, edits: fix.edits, output: await run(directory, what) };
			}
			return result;
		}

		if (built.code !== 0) throw new Error(`the program does not build:\n${built.stdout}${built.stderr}`);
		if (block.label === 'no_run') return result;
		result.output = await run(directory, 'the program');

		if (block.go !== undefined) {
			writeFileSync(path.join(directory, 'main.go'), block.go);
			const go = await exec('go', ['run', 'main.go'], directory);
			if (go.code !== 0) throw new Error(`the go compare program fails:\n${go.stdout}${go.stderr}`);
			if (go.stdout + go.stderr !== result.output) {
				throw new Error(`the go compare program prints\n${go.stdout}${go.stderr}\nwhere the Snello program prints\n${result.output}`);
			}
		}

		return result;
	} finally {
		rmSync(directory, { recursive: true, force: true });
	}
}

/**
 * What snello test printed for the test file in directory: a test block's
 * tests must pass, and a test_fail block's must fail, a test's failure
 * and not a build's.
 */
async function runTests(snello, directory, block) {
	// The package is the root of a module named after it, as a library of
	// one package is, so that snello test can name it. It needs a file
	// beside the test file to exist: the one-line package.snello. The code
	// the tests test is in the test file's hidden lines.
	const name = /^package\s+(\w+)/m.exec(block.program)?.[1];
	if (!name) throw new Error('a test file begins with its package clause');
	writeFileSync(path.join(directory, 'snello.mod'), `module ${name}\n\nsnello ${languageVersion}\n`);
	writeFileSync(path.join(directory, 'package.snello'), `package ${name}\n`);
	const ran = await exec(snello, ['test', ...block.args, '.'], directory);
	const output = ran.stdout + ran.stderr;
	if (block.label === 'test' && ran.code !== 0) throw new Error(`its tests do not pass:\n${output}`);
	if (block.label === 'test_fail' && !(ran.code === 1 && output.includes('--- FAIL'))) {
		throw new Error(`a test_fail file must have a test that fails, and snello test ends with status ${ran.code}:\n${output}`);
	}
	return { name: block.name, label: block.label, output };
}

/** The status and output of building the program name in directory. */
function build(snello, directory, name) {
	return exec(snello, ['build', '-o', 'program', name], directory);
}

/** The output of the program built in directory; it throws when it fails. */
async function run(directory, what) {
	const ran = await exec(path.join(directory, 'program'), [], directory);
	if (ran.code !== 0) throw new Error(`${what} ends with status ${ran.code}:\n${ran.stdout}${ran.stderr}`);
	return ran.stdout + ran.stderr;
}

/**
 * The fix the language server prefers for the first error of the program
 * in directory: its title, its edits, and the program with them applied;
 * or undefined when it offers none. It throws on a fix the page cannot
 * show: one that changes more than one line, or writes into an empty one.
 */
async function preferredFix(snello, directory, name, program) {
	const uri = pathToFileURL(path.join(directory, name)).href;
	const server = languageServer(snello, directory);
	try {
		await server.request('initialize', {
			processId: process.pid,
			rootUri: pathToFileURL(directory).href,
			workspaceFolders: [{ uri: pathToFileURL(directory).href, name: 'example' }],
			capabilities: {
				textDocument: {
					codeAction: { codeActionLiteralSupport: { codeActionKind: { valueSet: ['quickfix'] } }, isPreferredSupport: true },
				},
			},
		});
		server.notify('initialized', {});
		const errors = server.errorsOf(uri);
		server.notify('textDocument/didOpen', { textDocument: { uri, languageId: 'snello', version: 1, text: program } });
		const first = (await errors)[0];

		const actions = await server.request('textDocument/codeAction', {
			textDocument: { uri },
			range: first.range,
			context: { diagnostics: [first], only: ['quickfix'] },
		});
		const preferred = actions?.find((action) => action.isPreferred);
		if (!preferred) return undefined;

		const edits = preferred.edit?.changes?.[uri] ?? preferred.edit?.documentChanges?.find((change) => change.textDocument?.uri === uri)?.edits ?? [];
		const lines = program.split('\n');
		for (const edit of edits) {
			const { start, end } = edit.range;
			const shown = start.line === end.line && !edit.newText.includes('\n') && lines[start.line]?.length > 0;
			if (!shown) throw new Error(`the compiler’s fix, ${preferred.title}, is not a change within one line of the program, which the page shows`);
		}
		return { title: preferred.title, edits, program: applyEdits(program, edits) };
	} finally {
		await server.close();
	}
}

/**
 * text with the language server's edits applied: from the last position
 * to the first, and of two edits at one position the later first, so
 * that they land in the order the server gave them.
 */
function applyEdits(text, edits) {
	const starts = [0];
	for (let i = 0; i < text.length; i++) if (text[i] === '\n') starts.push(i + 1);
	const offset = (position) => starts[position.line] + position.character;
	const ordered = edits.map((edit, index) => ({ edit, index })).sort((a, b) => offset(b.edit.range.start) - offset(a.edit.range.start) || b.index - a.index);
	for (const { edit } of ordered) {
		text = text.slice(0, offset(edit.range.start)) + edit.newText + text.slice(offset(edit.range.end));
	}
	return text;
}

/**
 * A client of snello lsp, started in directory: requests, notifications,
 * the first errors published for a document, and close. Everything that
 * waits on the server fails when the server stops or takes longer than
 * timeLimit.
 */
function languageServer(snello, directory) {
	const child = spawn(snello, ['lsp'], { cwd: directory, stdio: ['pipe', 'pipe', 'ignore'] });
	const waiting = new Map();
	const errorsWaiting = new Map();
	let buffer = Buffer.alloc(0);
	let next = 1;

	const stopped = (why) => {
		const error = new Error(`the language server stopped: ${why}`);
		for (const { reject } of [...waiting.values(), ...errorsWaiting.values()]) reject(error);
		waiting.clear();
		errorsWaiting.clear();
	};
	child.on('exit', (code) => stopped(`it ended with status ${code}`));
	child.on('error', (error) => stopped(error.message));
	child.stdin.on('error', (error) => stopped(error.message));

	child.stdout.on('data', (chunk) => {
		buffer = Buffer.concat([buffer, chunk]);
		for (;;) {
			const end = buffer.indexOf('\r\n\r\n');
			if (end < 0) return;
			const length = Number(/Content-Length: (\d+)/i.exec(buffer.subarray(0, end).toString())?.[1]);
			if (buffer.length < end + 4 + length) return;
			const message = JSON.parse(buffer.subarray(end + 4, end + 4 + length).toString());
			buffer = buffer.subarray(end + 4 + length);
			receive(message);
		}
	});

	function receive(message) {
		if (message.id !== undefined && waiting.has(message.id)) {
			const { resolve, reject } = waiting.get(message.id);
			waiting.delete(message.id);
			if (message.error) reject(new Error(`the language server fails: ${message.error.message}`));
			else resolve(message.result);
		} else if (message.method === 'textDocument/publishDiagnostics') {
			const errors = message.params.diagnostics.filter((diagnostic) => diagnostic.severity === errorSeverity);
			if (errors.length > 0) errorsWaiting.get(message.params.uri)?.resolve(errors);
		} else if (message.id !== undefined && message.method) {
			send({ jsonrpc: '2.0', id: message.id, result: null });
		}
	}

	function send(message) {
		if (!child.stdin.writable) return;
		const body = Buffer.from(JSON.stringify(message));
		child.stdin.write(`Content-Length: ${body.length}\r\n\r\n`);
		child.stdin.write(body);
	}

	return {
		request(method, params) {
			const id = next++;
			send({ jsonrpc: '2.0', id, method, params });
			return withDeadline(new Promise((resolve, reject) => waiting.set(id, { resolve, reject })), `does not answer ${method}`);
		},
		notify(method, params) {
			send({ jsonrpc: '2.0', method, params });
		},
		errorsOf(uri) {
			return withDeadline(new Promise((resolve, reject) => errorsWaiting.set(uri, { resolve, reject })), 'reports no error for a compile_fail program');
		},
		async close() {
			try {
				await this.request('shutdown', null);
				this.notify('exit', null);
			} catch {
				// a server that does not answer is stopped below
			}
			child.kill();
		},
	};
}

/** promise, or a failure saying the language server what after timeLimit. */
function withDeadline(promise, what) {
	let timer;
	const deadline = new Promise((_, reject) => {
		timer = setTimeout(() => reject(new Error(`the language server ${what}`)), timeLimit);
	});
	return Promise.race([promise, deadline]).finally(() => clearTimeout(timer));
}

/**
 * The status and output of command run in directory, stopped when it
 * takes longer than timeLimit or its processes hold more than memoryLimit.
 */
function exec(command, args, directory) {
	return new Promise((resolve, reject) => {
		const child = spawn(command, args, { cwd: directory, detached: true, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, NO_COLOR: '1' } });
		let stdout = '';
		let stderr = '';
		let stopped = '';
		const stop = (why) => {
			stopped = why;
			try {
				process.kill(-child.pid, 'SIGKILL');
			} catch {
				// it has ended
			}
		};

		const timer = setTimeout(() => stop(`it took longer than ${timeLimit / 1000} seconds`), timeLimit);
		const watch = setInterval(() => {
			if (memoryOf(child.pid) > memoryLimit) stop(`its processes held more than ${memoryLimit / 1024 / 1024} GiB`);
		}, memoryPoll);

		child.stdout.on('data', (chunk) => (stdout += chunk));
		child.stderr.on('data', (chunk) => (stderr += chunk));
		child.on('error', reject);
		child.on('close', (code) => {
			clearTimeout(timer);
			clearInterval(watch);
			if (stopped) reject(new Error(`${path.basename(command)} ${args.join(' ')} was stopped: ${stopped}`));
			else resolve({ code, stdout, stderr });
		});
	});
}

/** The memory the processes of the group led by pid hold, in kilobytes. */
function memoryOf(pid) {
	try {
		const table = execFileSync('ps', ['-A', '-o', 'pgid=,rss='], { encoding: 'utf8' });
		let total = 0;
		for (const row of table.split('\n')) {
			const [group, rss] = row.trim().split(/\s+/).map(Number);
			if (group === pid) total += rss;
		}
		return total;
	} catch {
		return 0;
	}
}

/** What the cache holds in file, or undefined when it holds nothing whole. */
function readCached(file) {
	try {
		return JSON.parse(readFileSync(file, 'utf8'));
	} catch {
		return undefined;
	}
}

/** Writes text to file whole or not at all: an interrupted run leaves no half file. */
function writeAtomically(file, text) {
	mkdirSync(path.dirname(file), { recursive: true });
	const partial = `${file}.${process.pid}.partial`;
	writeFileSync(partial, text);
	renameSync(partial, file);
}

/** Runs work for each item, at most parallel at a time. */
async function inParallel(items, work) {
	let at = 0;
	const worker = async () => {
		while (at < items.length) await work(items[at++]);
	};
	await Promise.all(Array.from({ length: parallel }, worker));
}

/** object with its keys in order, so the file changes only with its content. */
function sorted(object) {
	return Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)));
}

await main();
