---
title: "16.18. Testing a main package"
description: "A program tests its main package as a library does: main_test.snello beside main.snello, and snello test on the directory."
---
A program tests its `main` package the same way: `main_test.snello` beside `main.snello`, and `snello test` on the directory.

The generated runner joins the package with its `main` left out, since a program's `main` is not what its tests call. Every other function of the package is tested as a library's would be.
