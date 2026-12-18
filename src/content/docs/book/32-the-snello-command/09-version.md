---
title: "32.9. Version"
description: "snello version prints the version, the commit it was built from, the channel and the platform:"
---
`snello version` prints the version, the commit it was built from, the channel and the platform:

```
$ snello version
snello 0.1.0 (8477985) stable darwin/arm64
```

A build from source says `devel` in the channel's place, and `-dirty` after a commit whose tree had changes; a binary built with no record of its commit leaves the commit out.
