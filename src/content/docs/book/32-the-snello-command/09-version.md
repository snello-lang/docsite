---
title: "32.9. Version"
description: "snello version prints the compiler's version, the commit it was built from, its channel and its platform."
---
`snello version` prints the version, the commit it was built from, the channel and the platform. On a Mac with Apple silicon, a release prints a line such as this one:

```text
$ snello version
snello 0.1.0 (8477985) stable darwin/arm64
```

- A build from source says `devel` in the channel's place.
- A commit whose tree had changes is followed by `-dirty`.
- A binary built with no record of its commit leaves the commit out.
