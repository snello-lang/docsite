---
title: "21.6. Array lengths"
description: "An array's length is a constant expression of any integer type, at least zero, and what the compiler says of one that is not."
---
An array's length is a constant expression of any integer type, at least zero:

```snello
# package main
#
# import "fmt"
#
const Size = 3
var cells [Size]int
var wide [2 * Size + 1]byte
#
# func main() {
# 	fmt.Println(len(cells), len(wide))
# }
```

A length that is not constant is refused: `n is not constant`. A negative length or a float is refused too: `array length must be a non-negative integer constant, not -1`.
