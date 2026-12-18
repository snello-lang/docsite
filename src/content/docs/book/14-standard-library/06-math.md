---
title: "14.6. math"
description: "The math package works over f64: its constants and functions, and the edges of Min and Max."
---
`math` works over `f64`: `Pi` is one, and every function takes and returns one. A program with another float type converts at the call. [Numbers](/book/20-numbers/) has the whole package, with `math/bits` and `math/rand`; this section is the start of it.

```snello
# package main
#
# import (
# 	"fmt"
# 	"math"
# )
#
# struct Circle {
# 	r f64
# }
#
func (c ref Circle) Area() f64      { return math.Pi * c.r * c.r }
func (c ref Circle) Perimeter() f64 { return 2 * math.Pi * c.r }
#
# func main() {
# 	c := Circle{r: 1}
# 	fmt.Printf("%.2f %.2f\n", c.Area(), c.Perimeter())
# }
```

```snello
# package main
#
# import (
# 	"fmt"
# 	"math"
# )
#
# func main() {
fmt.Println(math.Sqrt(16), math.Abs(-3.5), math.Min(2, 7), math.Max(2, 7))   // 4 3.5 2 7
fmt.Printf("%.2f %.0f %f\n", math.Pi, math.Pi, 1.5)                        // 3.14 3 1.500000
# }
```

```text
4 3.5 2 7
3.14 3 1.500000
```

The literals `2` and `7` take the type the parameters ask for, as [Numbers](/book/03-basics/04-numbers/) says, so `math.Min(2, 7)` needs no `2.0`.

The edges are Go's:

- `Abs(-0)` is `+0`.
- `Min` answers `-Inf` when either value is, then `NaN` when either is, and takes `-0` as the smaller zero.
- `Max` does the same with `+Inf` and `+0`.

The predeclared `min` and `max` follow Go's specification instead, where `NaN` wins over everything:

```snello
# package main
#
# import (
# 	"fmt"
# 	"math"
# )
#
# func main() {
# 	nan := math.NaN()
# 	inf := math.Inf(1)
fmt.Println(math.Min(nan, 1), math.Min(1, nan), math.Max(nan, 1), math.Min(-inf, nan), math.Max(inf, nan))
// NaN NaN NaN -Inf +Inf
fmt.Println(min(nan, 1.0), min(1.0, nan), max(nan, 1.0), max(1.0, nan), min(-inf, nan))
// NaN NaN NaN NaN NaN
# }
```

```text
NaN NaN NaN -Inf +Inf
NaN NaN NaN NaN NaN
```
