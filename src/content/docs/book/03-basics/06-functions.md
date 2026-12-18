---
title: "3.6. Functions"
description: "Declaring functions, returning several values as a tuple, how parameters take their arguments, variadic parameters and closures."
---
Here are two function declarations:

```snello ignore
func Copy(src ref string, dst ref string) Result<i64, error> { ... }

func popMin(n *Node) (*Node, *Node?) {
	match take(mut n.left) {
		None    => { right := take(mut n.right); return (n, right) },
		Some(l) => { min, rest := popMin(l); n.left = rest; return (min, Some(n)) },
	}
}
```

A function is declared with `func`. Its parameters are named before their types, and names that share a type are grouped: `func(from, to NodeID, w int)`.

## Several results

Several results are a tuple:

- written as a tuple type, `(*Node, *Node?)`;
- returned as a tuple, `return (n, right)`;
- taken apart at the call, `min, rest := popMin(l)`.

A return gives one value. So `return n, right`, without the parentheses, is refused with the form to write: `return gives one value, and several are one tuple: write return (a, b)`. In a match arm and after `??`, a comma after the return's value ends the arm or the element it stands in, so several values are a tuple there too.

## How a parameter takes its argument

A parameter says how the function takes its argument:

| Parameter | The function |
|---|---|
| `src ref string` | reads it |
| `out mut File` | changes it in place |
| `n *Node` | takes ownership of it |

[The three modes](/book/06-borrows/02-the-three-modes/) covers them. Until then, read `ref` as "borrowed to read" and `mut` as "borrowed to change".

## Any number of arguments

The last parameter may take any number of arguments: `func Sum(xs ...int) int`, called `Sum(1, 2, 3)` or `Sum(nums...)`. `...ref T` borrows them instead of taking them. [Variadic functions](/book/22-variadic-functions/) covers both forms.

## Closures

Function literals are closures. What a closure does with a variable decides how it holds it:

- A closure that only reads a variable borrows it.
- One that assigns to it borrows it mutably.
- One that consumes it takes it. Only a closure that runs once where it is written may do that: called there, deferred or spawned. [Closures](/book/06-borrows/05-how-long-a-borrow-lives/#closures) has the rule.

```snello
# package main
#
# import "fmt"
#
# type NodeID int
#
# struct Node {
# 	value    string
# 	children []NodeID
# }
#
# struct Tree {
# 	nodes []Node
# }
#
# func (t ref Tree) Walk(id NodeID, visit func(ref Node)) {
# 	n := ref t.nodes[id]
# 	visit(n)
# 	for _, child := range n.children {
# 		t.Walk(child, visit)
# 	}
# }
#
# func main() {
# 	t := Tree{nodes: []Node{{value: "root", children: []NodeID{1, 2}}, {value: "a", children: []NodeID{}}, {value: "b", children: []NodeID{}}}}
count := 0
t.Walk(0, func(n ref Node) { count += 1 })
fmt.Println(count)                 // 3
# }
```

```text
3
```
