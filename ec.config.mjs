// Copyright 2026 The Snello Programming Language. All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

// How code blocks are shown, for Markdown and for the Code component
// alike: here rather than in astro.config.mjs, since a plugin cannot be
// passed from the one to the other.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { defineEcConfig } from '@astrojs/starlight/expressive-code';
import { snelloBlocks } from './src/code/plugin.mjs';

// The grammar the editor highlights Snello with, which scripts/sync.mjs
// copies from vscode-extension, registered under the name a fence uses.
// It is read from the project's root, where every npm script runs: the
// Code component runs this file bundled elsewhere.
const snelloGrammar = {
	...JSON.parse(readFileSync(path.resolve('src/generated/snello.tmLanguage.json'), 'utf8')),
	name: 'snello',
};

export default defineEcConfig({
	themes: ['github-dark', 'github-light'],
	// Tabs stay tabs, as snello fmt writes them and Copy gives them; the
	// plugin's styles show each two columns wide.
	tabWidth: 0,
	// Code is set a size below the body text, 13px against 16px.
	styleOverrides: { codeFontSize: '0.8125rem' },
	shiki: { langs: [snelloGrammar], langAlias: { ebnf: 'txt' } },
	plugins: [snelloBlocks()],
});
