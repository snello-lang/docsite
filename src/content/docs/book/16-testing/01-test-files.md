---
title: "16.1. Test files"
description: "A package's tests live beside it in NAME_test.snello files, inside the package or as a package of their own, and never reach the program's binary."
---
A package's tests live beside it, in files named `NAME_test.snello`. A test file is part of its package only when the package is tested. `snello build`, `snello check` and `snello emit` never read one, and neither does an import of the package. So a test can be as large and as slow as it likes without costing the program.

## The package clause

A test file carries one of two package clauses:

| Clause | The test file |
|---|---|
| `package shapes`, the package's own | is part of the package and sees everything in it |
| `package shapes_test` | joins the directory's other test files in a package of their own, which imports `shapes` as its users do and sees only its exported names |

The standard library's own tests take the second form. They must: `expect` and `testing` import `sync`, `fmt`, `os` and `time`, so a test inside one of those packages would import itself.

- All the test files of a directory take the same form.
- A `main` package's tests are inside it, since `main` cannot be imported.
- The suffix `_test` on an import path names such a package and nothing else. Only a test file may import one, as only a test file may import `expect` and `testing`.

## Nothing of a test reaches the binary

Two packages exist for tests: `expect` asserts and `testing` runs. Only a test file may import them. An import from any other file is refused: `package testing is imported by test files alone`.

Together, the two rules guarantee that nothing of a test reaches a program's binary: not the test functions, not the two packages, and not the runner the compiler generates.
