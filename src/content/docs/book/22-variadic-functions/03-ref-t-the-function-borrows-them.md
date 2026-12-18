---
title: "22.3. ...ref T: the function borrows them"
description: "Inside the function, parts ...ref string is a ref []string of the arguments, each lent for the call alone."
---
Inside the function, `parts ...ref string` is a `ref []string` of the arguments, each lent for the call alone. A caller lends an owned value without writing `ref`, as to any `ref` parameter, and writes `ref` for a value it builds there, `ref made()`, which is dropped when the call's statement ends. While the call runs, the arguments' owners are frozen, as for any borrow.

The caller lays the arguments' values side by side in an array of its own stack frame and passes a view of it: no allocation, and nothing is dropped twice, since the values belong to their owners. That array lives for the call alone, so the function returns no borrow of the arguments:

```snello ignore
func first(xs ...ref string) ref string {
	return xs[0]   // cannot return a borrow of xs: the arguments of a variadic ...ref parameter are lent for the call alone
}
```

The same holds inside a closure in the function, which cannot return a borrow of `xs` either. Return a copy, `xs[0].Clone()`, or take the value returned as a `ref` parameter of its own: since `xs` is never a returned borrow's source, a function returning one borrow may take it beside a `...ref` parameter, `func pick(d ref string, xs ...ref string) ref string`.

There is no `...mut T`. A function that changes several values takes a `mut []T`, or a `[]mut T` its caller builds (chapter 6).
