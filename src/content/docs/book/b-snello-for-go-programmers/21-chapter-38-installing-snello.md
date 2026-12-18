---
title: "B.21. Chapter 38: Installing Snello"
description: "Chapter 38: Installing Snello, a section of Appendix B. Snello for Go programmers."
---
| In Go | In Snello |
|---|---|
| An archive or an installer per platform from go.dev/dl, its SHA256 on the page | The one-line install script, which checks the archive against the release's `SHA256SUMS`, or an archive per platform from the Releases page, with the list signed through Sigstore and each archive's provenance attested |
| `go install golang.org/dl/go1.x.y@latest` for another version | `SNELLO_VERSION=0.1.0` given to the script, `curl -fsSL … \| SNELLO_VERSION=0.1.0 sh`, or `$env:SNELLO_VERSION = '0.1.0'` before the line on Windows |
| A `go` line newer than the toolchain downloads that toolchain, under `GOTOOLCHAIN=auto` | A `snello` line newer than the compiler is refused, `this module needs snello 0.9.0; this is snello 0.1.0: upgrade the compiler` |
| `go version` | `snello version`, which adds the commit and the channel, `stable` for a release and `devel` for a build from source |
| Each major release is supported until two newer ones are out | The latest two minor releases get fixes, as Go's two do, and a `0.x` minor may break programs, saying how under **Breaking changes** in its notes |
