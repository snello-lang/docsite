---
title: "38.5. Versions, releases and pre-releases"
description: "What snello version prints, what a release and a pre-release are, and how a module's snello line names the release it was written for."
---
`snello version` says which compiler this is:

- the version;
- the commit it was built from;
- the channel: `stable` for a release, `devel` for a build from source;
- the platform.

A release prints a line such as this one:

```text
$ snello version
snello 0.1.0 (8477985) stable darwin/arm64
```

A release is a tag `vX.Y.Z`, with its archives on the Releases page.

A pre-release, such as `0.1.0-alpha.1`, is one on the way to the version it names. It is marked as such on the page, and is never the latest release. So the script and `go install …@latest` take a pre-release only while no release exists yet, or when you name it.

A module's `snello` line says which release it was written for, and a pre-release of that version compiles it. [Packages](/book/02-getting-started/08-packages/) shows the module file.
