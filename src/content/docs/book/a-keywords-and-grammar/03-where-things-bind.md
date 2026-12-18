---
title: "A.3. Where things bind"
description: "How ?, ??, < and { bind in a type or an expression, and how an if tells a binding from an initializer."
---
- `?` applies to the whole pointer or borrow before it and to the element inside a container: `*Node?` is an optional pointer, `ref T?` an optional borrow, `[]int?` a slice of optional ints, `map[K]V?` a map whose values are optional. An optional container is written with parentheses: `([]int)?`.
- Postfix `?` on an expression binds tighter than any prefix operator: `-x?` is `-(x?)`.
- `??` sits below every other operator and groups to the right: `a ?? b == c` is `a ?? (b == c)`, and `a ?? b ?? c` is `a ?? (b ?? c)`. Its right side is an expression, a block, or a `return`, `break` or `continue`.
- In a type, `<` always opens a type argument list: `arena.Index<Node>`. In an expression, `<` is less-than unless the tokens after it form a type list closed by `>` directly followed by `(` or `{`: `arena.New<Node>()`, `Stack<string>{}`. Avoid `a < b > (c)`, which reads as a call with type arguments.
- A `{` directly after a name opens a composite literal, except in the condition of an `if`, `for` or `match`, where it opens the body. To compare against a literal there, parenthesize it: `if x == (T{}) {`. A written-out type is never ambiguous: `for _, k := range []int{5, 3} {`.
- `if x := opt {` is a binding on an optional; `if x := f(); x > 0 {` is an initializer and a condition. The `;` tells them apart.
