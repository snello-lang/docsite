---
title: "5.5. Moving out of a container"
description: "Moving an element out of a slice, map or field with Remove, Pop, take and replace, and why a part of a temporary cannot be moved."
---
Indexing an owned slice or map does not move the element out: it lends it, as [Borrows](/book/06-borrows/) explains. To take an element, use a method that gives it up, `xs.Remove(i)`, `xs.Pop()` or `m.Remove(k)`, or use `take`:

```snello compile_fail
# package main
#
# struct Queue {
# 	buf  []string?
# 	head int
# }
#
# func main() {
# 	xs := []string{"a", "b"}
# 	q := Queue{buf: []string?{Some("x")}, head: 0}
first := xs[0]                        // ERROR "xs[0] cannot leave the slice it is in"
v := take(mut q.buf[q.head])          // moves the element out and leaves None behind
# }
```

## A part of a value no name holds

A part of a value no name holds stays where it is too:

- The field of a value a call lent, `pick(mut xs).name` where `pick` returns `mut Node`, is the borrowed value's.
- The field of a value a call returned, `row().name`, or of the cell a returned pointer points at, `(*mk()).name`, belongs to a temporary. The temporary is dropped when the statement ends, which would drop the part twice.

Every operation that takes a value is refused on such a part: an assignment, an argument passed by value, `if v := row().note`, a `match` arm binding by value, `row().note ?? ""`, `row().note?`, and `range` over `row().tags`.

Bind the temporary to a name first, `r := row(); s := r.name`, and the move is from `r`.

Reading the part where it is, or lending it, is fine, and the whole temporary is dropped once when the statement ends: `len(row().tags)`, `match row().name { ... }`, `if v := ref row().note`, `for _, t := range ref row().tags`, `grow(mut row().tags)`.

```snello ignore
s := pick(mut xs).name                // ERROR "pick(...).name is borrowed, so it cannot be given away"
n := (*mk()).name                     // ERROR "(*mk()).name cannot leave a value that has no name"
t := row().name                       // ERROR "row().name cannot leave a value that has no name"
fmt.Println(row().name, len(row().tags))   // fine: both are read where they are
```

## take and replace

`take(mut place)` moves the value out of a field or an element, and leaves the type's zero value in its place: `None` for an optional, `""` for a string, `0` for a number.

A channel handle, an owned pointer, a function value and a type with a `Drop` have no zero value, as [Which types have a zero value](/book/18-no-empty-values/02-which-types-have-a-zero-value/) says. So `take` refuses them, and any struct, tuple, array or enum holding one: `cannot take h.ch: chan int has no zero value to leave behind; replace(mut h.ch, value) leaves value in its place`. For such a field you have two choices:

- `replace(mut place, v)` moves the value out and leaves `v` in its place, for every type.
- Make the field optional, `(chan int)?`, and `take` leaves `None`.

`take` is how a linked structure is rebuilt without a temporary placeholder:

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
func (s mut Stack) Push(v string) {
	old := take(mut s.head)
	s.head = Some(&Node{value: v, next: old})
	s.len += 1
}
#
# func main() {
# 	s := Stack{}
# 	s.Push("a")
# 	s.Push("b")
# }
```

## Ranging over a collection

- Ranging over an owned collection by value consumes it, moving each element out in turn: `for k, v := range counts` moves the keys and values out of the map.
- Ranging over a borrow lends each element: `for _, c := range ref list` reads the list and keeps it.
