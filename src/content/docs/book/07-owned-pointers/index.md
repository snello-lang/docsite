---
title: "7. Owned pointers and recursive data"
description: "What an owned pointer *T is, when to use one instead of a borrow, an option or a shared handle, and how to build lists and trees with it."
---
A value of type `*T` is an owned pointer: it holds a `T` on the heap and is the one owner of it. `&expr` makes one, moving the value out of the expression into a fresh heap cell:

```snello title="push.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# struct Node {
# 	value string
# 	next *Node?
# }
#
# struct Stack {
# 	head *Node?
# }
#
# func (s mut Stack) Push(v string) {
# 	old := take(mut s.head)
s.head = Some(&Node{value: v, next: old})       // &x allocates x on the heap
# }
#
# func main() {
# 	s := Stack{head: None}
# 	s.Push("a".Clone())
# 	s.Push("b".Clone())
# 	top := s.head ?? return
# 	fmt.Println(top.value)
# }
```

That is the only way a pointer is made, and `&` is the only expression in Snello that allocates by itself. There is no address-of: a pointer never points into a variable, a field or an element, so it can never dangle. To refer to a place without owning it, use a borrow ([Borrows: ref and mut](/book/06-borrows/)).

This chapter shows when a pointer is the right tool and when another is, how to read through a pointer, and how to build and relink recursive types such as lists and trees.
