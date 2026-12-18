---
title: "12. Generics"
description: "How to write a type or a function once for any type: type parameters, generic methods, enums and functions, and how they compile."
---
A generic type is written once for any element type. Its type parameters follow its name in angle brackets, and its fields use them as types:

```snello
# package main
#
struct List<T> {
	items []T
}
#
# func main() {}
```

`List` on its own is not a type; `List<int>` and `List<string>` are. Each use names the type arguments, one per parameter, and a value is built as for any struct:

```snello title="list.snello"
# package main
#
# import "fmt"
#
# struct List<T> {
# 	items []T
# }
#
# func main() {
l := List<int>{}
# 	fmt.Println(len(l.items))
# }
```

Two uses with the same arguments are the same type, and uses with different arguments are different types. A `List<string>` cannot be passed where a `List<int>` is wanted, and the compiler's message names both.

This chapter shows the methods of a generic type, what a type parameter can do, generic enums and how generics compile. It then shows generic functions, how a call finds its type arguments, and a length as a parameter.

The declarations of `List` and `Map` are cut from the [generics example](https://github.com/snello-lang/snello/blob/main/examples/generics/generics.snello) in Snello's repository.
