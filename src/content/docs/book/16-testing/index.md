---
title: "16. Testing"
description: "How to write tests in _test.snello files with expect and testing, run them with snello test, and add benchmarks, examples and golden files."
---
A test in Snello is a plain function in a file beside the code it tests. The `expect` package asserts, the `testing` package runs the tests, and `snello test` builds and runs them. Nothing of a test reaches the program's binary.

This chapter shows how to write test files and tests, run them, and read what a failure prints. It covers subtests and tables, logging and skipping, helpers, temporary directories and other settings a test undoes, readers that misbehave on purpose, parallel tests, benchmarks, examples and golden files. It then lists the flags of `snello test`, the events it prints for tools, and what a test cannot do.

If you come from Go, [Snello for Go programmers](/book/b-snello-for-go-programmers/02-chapter-3-basics/) maps Go's testing tools onto this chapter. The reasoning behind the design is in [Testing: _test.snello files, the testing package and snello test](https://github.com/snello-lang/snello/blob/main/_docs/design/09-testing.md).
