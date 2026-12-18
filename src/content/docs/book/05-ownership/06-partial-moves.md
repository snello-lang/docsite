---
title: "5.6. Partial moves"
description: "Moving one field out of an owned value and leaving the rest, and why a value with a Drop keeps its fields."
---
A field may be moved out of an owned value, leaving the rest in place, as long as the whole value is never used again. The usual case is a heap node that is about to be dropped:

```snello
# package main
#
# struct Node {
# 	value string
# 	next  *Node?
# }
#
# struct Stack {
# 	head *Node?
# 	len  int
# }
#
# func (s mut Stack) Push(v string) {
# 	old := take(mut s.head)
# 	s.head = Some(&Node{value: v, next: old})
# 	s.len += 1
# }
#
func (s mut Stack) Pop() string? {
	n := take(mut s.head) ?? return None
	s.head = n.next                   // moving a field out of the owned node n
	s.len -= 1                        // is allowed because n is dropped at the
	return Some(n.value)              // end of this function
}
#
# func main() {
# 	s := Stack{}
# 	s.Push("a")
# 	s.Pop()
# }
```

Using `n` as a whole after `n.next` moved out would be an error: `n is used whole after a part of it was moved out of it`.

## A value with a Drop

A value whose type implements `Drop` is the exception: its `Drop` reads its fields when it goes, so none may leave it first.

- `t := s.name` on such an `s` is refused: `s.name cannot leave s, whose Drop reads it`.
- So is a pattern that binds a variant's part by value, out of an enum with a `Drop`.

Instead, do one of these:

- clone the field;
- take it with `replace(mut s.name, v)`, which leaves `v` for the `Drop` to read;
- take it with `take(mut s.name)`, which leaves the zero value;
- match on `ref e`, to lend the parts.
