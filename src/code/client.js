// Copyright 2026 The Snello Programming Language. All rights reserved.
// Use of this source code is governed by a BSD-style
// license that can be found in the LICENSE file.

// The buttons of a Snello code block (src/code/plugin.mjs), for every
// block of the page at once. Each button sets an attribute on its block,
// and the block's styles show what that attribute asks for: every line,
// the Go program beside it, the output or the compiler's message, the
// program with the compiler's fix. Close takes the block back to how the
// page showed it. A line read by screen readers says what each showed. A
// note's text shows under the code when its name is pointed at, focused
// or pressed.

const buttons = {
	'sn-show-all': (button) => press(button, button.closest('figure').toggleAttribute('data-show-all')),
	'sn-show-go': (button) => press(button, button.closest('.sn-pair').toggleAttribute('data-go')),
	'sn-run': (button) => {
		const figure = button.closest('figure');
		figure.setAttribute('data-ran', '');
		const refused = figure.querySelector('.sn-message') && !figure.hasAttribute('data-fixed');
		tell(figure, refused ? 'The compiler refuses the program; its message is under the code.' : 'The output is under the code.');
	},
	'sn-apply-fix': (button) => {
		const figure = button.closest('figure');
		figure.setAttribute('data-fixed', '');
		tell(figure, 'The fix is applied to the code, and the output is under it.');
		figure.querySelector('.sn-close').focus();
	},
	'sn-close': (button) => {
		const figure = button.closest('figure');
		figure.removeAttribute('data-ran');
		figure.removeAttribute('data-fixed');
		tell(figure, '');
		figure.querySelector('.sn-run').focus();
	},
};

function press(button, on) {
	button.setAttribute('aria-pressed', String(on));
}

function tell(figure, text) {
	figure.querySelector('.sn-status').textContent = text;
}

document.addEventListener('click', (event) => {
	const button = event.target instanceof Element && event.target.closest('button');
	if (!button) return;
	const act = Object.keys(buttons).find((name) => button.classList.contains(name));
	if (act) buttons[act](button);
	else showNote(event);
});

function showNote(event) {
	const name = event.target instanceof Element && event.target.closest('.sn-note');
	if (!name) return;
	const figure = name.closest('figure');
	figure.querySelector('.sn-note[aria-current]')?.removeAttribute('aria-current');
	name.setAttribute('aria-current', 'true');
	figure.querySelector('.sn-note-text').textContent = name.dataset.note;
}

document.addEventListener('mouseover', showNote);
document.addEventListener('focusin', showNote);
