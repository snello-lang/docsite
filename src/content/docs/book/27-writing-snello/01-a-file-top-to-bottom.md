---
title: "27.1. A file, top to bottom"
description: "A file reads from what a package gives to how it does it:"
---
A file reads from what a package gives to how it does it:

1. The package comment, on one file of the package, saying what the package is for and how it is used.
2. The imports.
3. Every constant, in one place, each group with a comment: the characters a parser reads, the limits, the literal names. No constant is declared between functions.
4. The package's variables, after the constants.
5. The types: the exported ones first, then the unexported ones its code uses. An enum stands with the other types; a set of constants that only make sense with one type may follow it directly, as Go places an enumeration's constants after their type.
6. The exported functions and, for each type, its exported methods and its functions of the type (chapter 26).
7. The unexported functions and methods: the helpers, after everything a user calls.

A type's exported methods come before its unexported ones, never between them. A reader looking for what a type offers finds it in one run, and the helpers those methods use come after:

```snello ignore
func (q ref Queue<T>) Len() int { ... }
func (q mut Queue<T>) Push(v T) { ... }
func (q mut Queue<T>) Pop() T? { ... }

// grow is a helper: it comes after the last exported method of Queue
func (q mut Queue<T>) grow() { ... }
```
