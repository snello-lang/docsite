---
title: "21.6. Array lengths"
description: "An array's length is a constant expression of any integer type, at least zero:"
---
An array's length is a constant expression of any integer type, at least zero:

```snello ignore
const Size = 3
var cells [Size]int
var wide [2 * Size + 1]byte
```

A length that is not constant is refused, `array length must be a non-negative integer constant: n is not constant`, and so is a negative one or a float.
