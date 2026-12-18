---
title: "7.3. Optional pointers and recursive types"
description: "A type holds itself through a pointer, a slice or a map, never by value; how to write lists and expression trees with *T and *T?."
---
A type cannot hold itself by value, since it would have no finite size. It holds itself through a pointer, a slice or a map. `struct R { r R? }` is refused with `invalid recursive type R: it contains itself; hold it through a pointer, *R`.

The link is usually optional, because a chain ends:

```snello ignore
struct Node {
	value string
	next  *Node?                 // owned pointer, or None
}
```

`*Node?` reads as "an optional owned pointer to a node": `?` applies to the pointer, as [T?](/book/08-option-result/01-t/) explains. An expression enum holds its operands the same way, and a `match` reaches them through the pointer with no extra syntax:

```snello ignore
enum Expr {
	Lit(f64)
	Neg(*Expr)
	Bin(op Token, lhs *Expr, rhs *Expr)
}

func Eval(e ref Expr) f64 {
	return match e {
		Lit(v)           => v,
		Neg(inner)       => -Eval(inner),
		Bin(Plus, l, r)  => Eval(l) + Eval(r),
		...
	}
}
```
