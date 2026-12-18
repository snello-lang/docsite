---
title: "51.4. What is left out"
description: "What is left out, a section of 51. Wiping secrets from memory: crypto/secret."
---
- **A copy you make.** `copied := *key.Expose()` is the program's to wipe. Inside `Do` a copy on the stack is erased, and one on the heap is not: put it in a `Box`.
- **What `Do`'s function returns,** or writes to a variable outside it.
- **Copies the system made while the key was alive:** in swap, in a hibernation file, or in a core dump.
