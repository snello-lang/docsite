---
title: "27. Writing Snello"
description: "The one way Snello code is written: file order, names, named constants, comments, errors as values, ownership in signatures and layout."
---
Snello code is written one way, so that a reader who knows one package can read any other without learning its author's habits first. This chapter sets that way down. The standard library is held to it, and the rest of this book writes its examples in it.

It builds on Go's own conventions, gofmt's layout and Effective Go's naming. It adds what Snello needs that Go does not have:

- constants that cannot be patterns;
- values that may not be empty;
- borrows.

By the end of the chapter you know how to order a file, name its functions and values, name its constants, comment it, report its errors, say in a signature what a function does with its arguments, and lay out its code.
