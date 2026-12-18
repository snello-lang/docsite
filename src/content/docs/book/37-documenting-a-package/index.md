---
title: "37. Documenting a package"
description: "How to document a package with comments on its declarations, and how snello doc prints them in a terminal or serves them to a browser."
---
A package documents itself with comments on its declarations, and `snello doc` prints them. It prints a package's overview, a name's page, or a member of a type. It does so for the standard library, the predeclared names and your own packages alike.

What `snello doc` prints comes from the package as the checker sees it. So a page is always of a package that compiles. It also shows what a signature says, which a comment need not repeat:

- how each argument is passed, `ref`, `mut` or by value;
- the traits a type implements.

In this chapter you write doc comments, read the documentation with `snello doc`, write examples that `snello test` checks, and read the pages in a browser.

For the reasoning behind this design, see the design note [Documentation](https://github.com/snello-lang/snello/blob/main/_docs/design/13-documentation.md).
