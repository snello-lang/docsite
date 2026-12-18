---
title: "22.3. ...ref T: the function borrows them"
description: "How a ...ref T parameter borrows its arguments for the call alone, why the function returns no borrow of them, and why there is no ...mut T."
---
Inside the function, `parts ...ref string` is a `ref []string` of the arguments, each lent for the call alone.

- A caller lends an owned value without writing `ref`, as to any `ref` parameter.
- A caller writes `ref` for a value it builds at the call, `ref made()`. That value is dropped when the call's statement ends.
- While the call runs, the arguments' owners are frozen, as for any borrow.

The caller lays the arguments' values side by side in an array of its own stack frame, and passes a view of it. Nothing is allocated, and nothing is dropped twice, since the values belong to their owners.

That array lives for the call alone, so the function returns no borrow of the arguments:

```snello compile_fail
# package main
#
func first(xs ...ref string) ref string {
	return xs[0]   // cannot return a borrow of xs: the arguments of a variadic ...ref parameter are lent for the call alone
}
#
# func main() {}
```

A closure inside the function cannot return a borrow of `xs` either.

Return a copy, `xs[0].Clone()`. Or take the value returned as a `ref` parameter of its own. Since `xs` is never the source of a returned borrow, a function that returns one borrow may take it beside a `...ref` parameter: `func pick(d ref string, xs ...ref string) ref string`.

There is no `...mut T`. A function that changes several values takes a `mut []T`, or a [`[]mut T`](/book/06-borrows/11-slices-of-borrows/) its caller builds.
