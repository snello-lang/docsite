---
title: "6.8. Returning a borrow"
description: "When a method or function may return a borrow with nothing written, and when its signature must say which parameter the borrow comes from."
---
A method may return a borrow into its receiver. The result lives as long as the receiver borrow does:

```snello title="peek.snello"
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
func (s ref Stack) Peek() ref string? {
	n := s.head ?? return None
	return Some(ref n.value)
}
#
# func main() {
# 	s := Stack{head: Some(&Node{value: "top", next: None})}
# 	fmt.Println(s.Peek())
# }
```

A function may do the same with its only borrowed parameter: `func Trim(s ref string) ref string`. With two borrowed parameters, the caller would not know which one the result is of, so the signature must say it:

```snello compile_fail title="longest.snello"
# package main
#
func Longest(a ref string, b ref string) ref string {    // ERROR "Longest returns a borrow, and does not say whether of a or b"
# 	return a
# }
#
# func main() {}
```

[keep: a borrow used after the call](/book/06-borrows/09-keep-a-borrow-used-after-the-call/) shows how the signature says it.
