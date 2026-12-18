---
title: "40. The language server"
description: "snello lsp, Snello's language server: what it gives an editor, and how to run it in VS Code, Neovim, Helix and other editors."
---
`snello lsp` is Snello's language server, a command of `snello` itself. An editor starts it and talks to it over the Language Server Protocol, the one protocol every editor of note speaks.

It reports the errors of the files the editor has open as you type. To an editor that shows a diagnostic's related information, as VS Code does, they are word for word what `snello check` would print. It answers hover, go to definition and the other requests an editor makes. It checks through the compiler's own loader and checker, so the editor and the build never disagree on a program.

In this chapter you see what the server does, and how to run it in your editor.

For the reasoning behind this design, see the design note [The language server](https://github.com/snello-lang/snello/blob/main/_docs/design/15-language-server.md).
