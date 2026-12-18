---
title: "38.5. Versions, releases and pre-releases"
description: "snello version says which compiler this is: the version, the commit it was built from, the channel, stable for a release and devel for a build from source,…"
---
`snello version` says which compiler this is: the version, the commit it was built from, the channel, `stable` for a release and `devel` for a build from source, and the platform:

```
$ snello version
snello 0.1.0 (8477985) stable darwin/arm64
```

A release is a tag `vX.Y.Z` with its archives on the Releases page; a pre-release, `0.1.0-alpha.1`, is one on the way to the version it names, marked as such on the page and never the latest release, so the script and `go install …@latest` take it only while no release exists yet, or when named. A module's `snello` line says which release it was written for, and a pre-release of that version compiles it; [chapter 2](/book/02-getting-started/) has the module file.
