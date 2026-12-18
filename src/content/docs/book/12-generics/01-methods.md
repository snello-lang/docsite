---
title: "12.1. Methods"
description: "A method of a generic type names the type's parameters in its receiver and uses them in its signature and body."
---
A method of a generic type names the type's parameters in its receiver, and uses them in its signature and body:

```snello
# package main
#
# import "fmt"
#
# struct List<T> {
# 	items []T
# }
#
func (l mut List<T>) Push(v T)         { l.items.Push(v) }
func (l ref List<T>) Len() int         { return len(l.items) }
func (l ref List<T>) Get(i int) ref T? {
	if i < len(l.items) { return Some(ref l.items[i]) }
	return None
}
#
# func main() {
# 	l := List<int>{}
# 	l.Push(7)
# 	fmt.Println(l.Len(), l.Get(0), l.Get(1))
# }
```

The receiver's arguments must be names. They declare the parameters for the method, which may name them differently from the declaration. A type in their place, `func (l ref List<int>) Sum() int`, is refused: a method belongs to every `List`, not to one of them.

The method's types are the declaration's with the arguments in place of the parameters. Called on a `List<int>`, `Push` takes an `int` and `Get` returns a `ref int?`.
