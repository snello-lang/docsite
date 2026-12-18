---
title: "4.1. Structs"
description: "Declaring a struct and its fields, building one with a literal, field defaults, and methods with ref, mut and owned receivers."
---
A struct holds all of its fields at once:

```snello
# package main
#
# type NodeID int
#
struct Node {
	value    string
	parent   NodeID?               // None for the root
	children []NodeID
	live     bool                  // false after Remove; the slot is kept
}

struct Count {
	word string
	n    int
}
#
# func main() {
# 	n := Node{value: "root", parent: None, children: []NodeID{}, live: true}
# 	c := Count{word: "go", n: 1}
# }
```

A struct declaration is the word `struct`, the name of the type, and its fields in braces.

- A field is a name and a type, on a line of its own.
- Fields of one type may share a line: `x, y int`.
- A short struct fits on one line, with a semicolon between its fields: `struct Point { x int; y int }`.
- The traits a struct implements are listed on the same line: `struct TempDir impl Drop { path string }`. [Traits](/book/11-traits/) covers them.

`type Name T` gives a new name to an existing type, as in `type NodeID int`. [A new type over another](/book/04-structs-enums-match/03-a-new-type-over-another-type/) covers it.

A struct is built with a keyed literal and used with dot notation:

```snello
# package main
#
# type NodeID int
#
# struct Node {
# 	value    string
# 	parent   NodeID?
# 	children []NodeID
# 	live     bool
# }
#
# struct Tree {
# 	nodes []Node
# }
#
# struct Vec3 {
# 	x, y, z f64
# }
#
# func node(value string) {
n := Node{value: value, parent: None, children: []NodeID{}, live: true}
# }
#
# func vector() {
v := Vec3{1, 2, 3}                    // every field in order, when the names add nothing
# }
#
# func tree(value string, id NodeID) {
t := Tree{nodes: []Node{{value: value, parent: None, children: []NodeID{}, live: true}}}
if !t.nodes[id].live { return }
# }
#
# func main() {
# 	node("a")
# 	vector()
# 	tree("root", 0)
# }
```

Every field has a zero value, so `Stack{}` is an empty stack. A named type is converted with a call of its name: `NodeID(len(t.nodes))`.

## Field defaults

A field may declare a default after its type, `port int = 8080`. A literal that leaves the field out takes the default, so `Server{backlog: 16}` listens on 8080. A positional literal may stop before the last fields that have one: `Size{3}`.

A function takes its settings as such a struct. [Default field values](/book/23-default-field-values/) tells the whole of it.

## Methods

```snello ignore
func (t mut Tree) AddChild(parent NodeID, value string) NodeID { ... }
func (t ref Tree) Path(id NodeID) []string { ... }
func (f File) Close() Result<(), error> { ... }
```

A method is a function with a receiver in parentheses before its name. It is called with dot notation: `t.Path(b)`.

The receiver says what the method does to its value, the way a parameter does:

| Receiver | The method |
|---|---|
| `t ref Tree` | reads the tree |
| `t mut Tree` | changes it |
| `f File` | takes it, so after `f.Close()` the file is gone and cannot be used again |

[Borrows](/book/06-borrows/) gives the rules. A call borrows its receiver by itself, so `t.Path(b)` is written without `ref`.
