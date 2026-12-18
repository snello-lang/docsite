---
title: "6.3. At the call site"
description: "How a call lends a value: when ref and mut are written, what mut can lend, and how fields and methods are reached through a borrow."
---
This page shows what a call writes to lend a value, and how code reaches a value through a borrow.

```snello title="lending.snello"
# package main
#
# import (
# 	"bytes"
# 	"fmt"
# 	"io"
# 	"strings"
# )
#
# struct Job {
# 	text string
# }
#
# struct Item {
# 	name string
# }
#
# func (x ref Item) Describe() {
# 	fmt.Println("item", x.name)
# }
#
# func main() {
# 	job := Job{text: "lend the text"}
# 	in := strings.NewReader("copied")
# 	out := bytes.NewBufferString("")
# 	x := Item{name: "x"}
strings.Fields(ref job.text)          // lend the text for the call; ref is optional here
io.Copy(mut out, mut in)              // both lent mutably for the duration of the copy
x.Describe()                          // a receiver borrows itself: no keyword
# 	fmt.Println(out.String())
# }
```

## When the keyword is written

- **`ref` is optional.** Passing an owned value to a `ref` parameter borrows it with no keyword, as a receiver already does. Writing `ref` makes the borrow visible and means the same thing.
- **An owned pointer is lent as what it holds.** `total(head)`, with `head` a `*Node`, fits a `ref Node` parameter.
- **`mut` is always written** when the argument is an owned value, because a visible mutation is worth a word.
- **A borrow variable is passed on as itself**, with no keyword, since its mode is already part of its type: `visit(n)` where `n` is a `ref Node`, `bump(a, b)` where both are `mut int`.
- **Receivers follow the parameter they are.** `func (t ref Tree) Path()` reads the tree, `func (t mut Tree) AddChild()` changes it, and `func (f File) Close()` takes it.

## What `mut` can lend

`mut` lends something that can change:

- a variable;
- a field, an element, a slice or `*p` of one;
- a value made for the statement: a call's result, such as the stream in `fmt.Fprintln(mut os.Stderr(), "x")`, or a literal of a struct.

A constant never changes, so `mut` of one is refused. What the callee wrote would go to a copy and be lost. This holds however the constant is written:

- named, `mut limit`;
- as a literal, `mut 5`;
- computed from constants, `mut (limit * 2)` or `mut int(limit)`.

A method with a `mut` receiver called on a constant is refused for the same reason. So is `mut s[0]` on a string, since the bytes of a string do not change. Copy the value into a variable and lend that:

```snello compile_fail title="constant.snello"
# package main
#
# const limit = 5
#
# func bump(n mut int) {
# 	*n += 1
# }
#
# func main() {
bump(mut limit)                       // ERROR "mut needs a place, a variable or a field, element or *p of one"
n := limit
bump(mut n)                           // fine: n is a variable
# }
```

## A borrow in a local name

A borrow can also be bound to a local name. It then lives from that line to its last use, on any path the function can take:

```snello title="local.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# struct Node {
# 	name string
# 	live bool
# }
#
# struct Tree {
# 	nodes []Node
# }
#
# func visit(n ref Node) {
# 	fmt.Println("visit", n.name)
# }
#
# func show(t ref Tree, id int) {
n := ref t.nodes[id]                  // n is a borrow of one node, no copy
if !n.live { return }
visit(n)
# }
#
# func main() {
# 	t := Tree{nodes: []Node{Node{name: "a", live: true}, Node{name: "b", live: false}}}
# 	show(ref t, 0)
# 	show(ref t, 1)
# }
```

## Reaching through a borrow

Through a borrow, fields and methods are reached with a dot; no `*` is written.

A method that takes its receiver by value takes the value the borrow reaches:

- A `Copy` value is copied, and the borrow stays yours.
- A value that is not `Copy` cannot leave the borrow. The method needs a `ref` receiver, or a clone to take.

```snello compile_fail title="receiver.snello"
# package main
#
# struct Square {
# 	side int
# }
#
# func (s Square) Area() int {
# 	return s.side * s.side
# }
#
# struct Label {
# 	text string
# }
#
# func (l Label) Text() string {
# 	return l.text.Clone()
# }
#
func grow(s mut Square) int {
	before := s.Area() + s.Area()        // Square is Copy: each call reads a copy
	s.side += 1                           // and s still changes the square
	return before
}

func title(l mut Label) string {
	return l.Text()                       // ERROR "l is borrowed, so it cannot be given away"
}
#
# func main() {}
```

Replacing the whole value behind a `mut` is the one place `*` appears: `*cur = Some(&Node{...})`, and for a `mut int` named `n`, `*n += 1`. Writing `n = 5`, `n += 1` or `n++` instead is an error. Assigning to a borrow variable rebinds it to another place, as in `cur = mut n.left`.
