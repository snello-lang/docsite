---
title: "40. The language server"
description: "snello lsp is Snello's language server, a command of snello itself: an editor starts it beside itself and talks to it over the Language Server Protocol, the…"
---
`snello lsp` is Snello's language server, a command of `snello` itself: an editor starts it beside itself and talks to it over the Language Server Protocol, the one protocol every editor of note speaks. It reports the errors of the files the editor has open, as the developer types, word for word what `snello check` would print, and it answers hover and go to definition. It checks through the compiler's own loader and checker, so the editor and the build never disagree on a program. [The language server](https://github.com/snello-lang/snello/blob/main/_docs/design/15-language-server.md) has the design.
