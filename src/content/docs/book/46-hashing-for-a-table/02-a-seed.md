---
title: "46.2. A Seed"
description: "A Seed is the key."
---
```snello ignore
import "hash/maphash"

seed := maphash.MakeSeed()
```

A `Seed` is the key. `MakeSeed` draws a new one from the runtime's random source each time it is called, so two seeds differ, and a program run twice draws different ones. A `Seed` is a plain value, copied as one; its words cannot be read, and it prints as `maphash.Seed{…}` by every verb, so it cannot leak into a log.
