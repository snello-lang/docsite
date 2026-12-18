---
title: "27. Writing Snello"
description: "Snello code is written one way, so that a reader who knows one package can read any other without learning its author's habits first."
---
Snello code is written one way, so that a reader who knows one package can read any other without learning its author's habits first. This chapter sets that way down. The standard library is held to it, and it is the way the rest of this book writes its examples. It builds on Go's own conventions, gofmt's layout and Effective Go's naming, and adds what Snello needs that Go does not have: constants that cannot be patterns, values that may not be empty, and borrows.
