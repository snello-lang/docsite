---
title: "16.9. Temporary directories"
description: "testing.TempDir() makes a directory the test owns, removed with everything in it when the value goes out of scope."
---
`testing.TempDir()` makes a directory the test owns and returns it as a `testing.Dir`. `Path()` gives its path, and `Join(name)` a path inside it.

The directory and everything in it are removed when the value goes out of scope: at the end of the test, or when the test fails. The value's `Drop` removes it. Nothing is registered, and nothing is cleaned up by name.
