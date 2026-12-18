// Copyright 2026 The Snello Programming Language. All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

// A Markdown plugin that pairs a Snello program with the go compare block
// right after it (scripts/lib/blocks.mjs): both go into one element, which
// the program's Go button lays out side by side, and the program's meta
// string gains the word "compared", which gives the program that button.

import { defineMdastPlugin } from 'satteri';
import { comparesOf } from '../../scripts/lib/blocks.mjs';

export const comparedWord = 'compared';

export const compare = defineMdastPlugin({
	name: 'snello-compare',
	code(node, context) {
		if (node.lang !== 'go' || !comparesOf(node.meta)) return;
		const program = context.parent(node).children[context.indexOf(node) - 1];
		if (program?.type !== 'code' || program.lang !== 'snello') return;

		context.setProperty(program, 'meta', [program.meta, comparedWord].filter(Boolean).join(' '));
		context.insertBefore(program, { type: 'html', value: '<div class="sn-pair">' });
		context.insertAfter(node, { type: 'html', value: '</div>' });
	},
});
