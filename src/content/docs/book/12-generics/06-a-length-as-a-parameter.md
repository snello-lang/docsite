---
title: "12.6. A length as a parameter"
description: "A declaration may take a length beside its types, so a structure or a function over arrays is written once for every size."
---
A declaration may take a length beside its types, `struct Ring<T, N: int>`. A structure holding its items in place, or a function over arrays, is then written once for every size:

- `Ring<byte, 64>{}` gives the length;
- `Sum(ref samples)` finds the length from the array.

[Lengths as parameters](/book/48-lengths-as-parameters/) is about it.
