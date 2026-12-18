---
title: "14. The standard library"
description: "How to import a package of the standard library, what each package holds, and a tour of the ones a program uses most."
---
Snello predeclares little: the basic types, `Option` and `Result`, the methods of slices, maps and strings, the built-in functions and the standard traits. Everything else lives in a package. A program names what it uses through an import, as the earlier chapters did with `fmt`:

```snello
# package main
#
import (
	"fmt"
	"math"
)
#
# func main() {
# 	fmt.Println(math.Pi)
# }
```

This chapter shows how to import a package and lists what each package of the library holds. It then tours the packages a program uses most: `io` and `os`, `bytes`, `path`, `math`, `strings` and `strconv`, `fmt`, `sort` and `time`, `arena`, `rc`, `bufio` and `net`. It ends with how a package of your own reaches C.

The reasoning behind the library is in the design note [The standard library](https://github.com/snello-lang/snello/blob/main/_docs/design/05-standard-library.md).
