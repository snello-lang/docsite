---
title: "46.2. A Seed"
description: "A maphash.Seed is the key of the hash, drawn by MakeSeed, new on every call and never printed."
---
A `Seed` is the key. `MakeSeed` draws one:

```snello
# package main
#
import "hash/maphash"

# func main() {
seed := maphash.MakeSeed()
# }
```

- **Each call draws a new one,** from the runtime's random source. Two seeds differ, and a program run twice draws different ones.
- **A `Seed` is a plain value,** copied as one.
- **It cannot leak into a log.** Its words cannot be read, and it prints as `maphash.Seed{…}` by every verb.
