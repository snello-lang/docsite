---
title: "35. Dependencies"
description: "The design is section 9 and decision 8 of Packages and modules."
---
The design is section 9 and decision 8 of [Packages and modules](https://github.com/snello-lang/snello/blob/main/_docs/design/08-packages.md). The commands are [`cmd/snello/deps.go`](https://github.com/snello-lang/snello/blob/main/cmd/snello/deps.go); the module file, the module cache, the selection of versions and the lock file are [`compiler/importer/`](https://github.com/snello-lang/snello/tree/main/compiler/importer): `mod.go`, `modcache.go`, `versions.go` and `requires.go`.

A Snello program uses a library someone else wrote by naming the library's git repository and a release of it. The build fetches the library, checks it, and records exactly what it built against, so that every machine that builds the program builds the same thing. There is nothing to install and no copy of the library to keep in your repository: dependencies are fetched and just work.
