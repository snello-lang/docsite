---
title: "B.21. Chapter 38: Installing Snello"
description: "How installing Snello compares with installing Go: the install script, versions, a module that needs a newer compiler, and what is supported."
---
This page maps [Installing Snello](/book/38-installing/) onto Go.

| In Go | In Snello |
|---|---|
| An archive or an installer per platform from go.dev/dl, with its SHA256 on the page | The one-line install script, which checks the archive against the release's `SHA256SUMS` ([The one line](/book/38-installing/01-the-one-line/)). Or an archive per platform from the Releases page, with the list signed through Sigstore and each archive's provenance attested ([By hand, from a release](/book/38-installing/02-by-hand-from-a-release/)) |
| `go install golang.org/dl/go1.x.y@latest` for another version | `SNELLO_VERSION=0.1.0` given to the script: `curl -fsSL … \| SNELLO_VERSION=0.1.0 sh`, or `$env:SNELLO_VERSION = '0.1.0'` before the line on Windows |
| A `go` line newer than the toolchain downloads that toolchain, under `GOTOOLCHAIN=auto` | A `snello` line newer than the compiler is refused: `this module needs snello 0.9.0; this is snello 0.1.0: upgrade the compiler` |
| `go version` | `snello version`, which adds the commit and the channel: `stable` for a release, and `devel` for a build from source |
| Each major release is supported until two newer ones are out | The latest two minor releases get fixes, as Go's two do. A `0.x` minor release may break programs, and its notes say how under **Breaking changes** ([What is supported](/book/38-installing/06-what-is-supported/)) |
