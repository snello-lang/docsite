---
title: "13.5. A tree"
description: "A tree that keeps its nodes in one arena and its links, to children and to the parent, as indices."
---
A tree keeps its nodes in one arena and its links as indices, in both directions:

```snello
# package main
#
# import (
# 	"arena"
# 	"fmt"
# )
#
struct Node {
	value    string
	parent   arena.Index<Node>?         // None for the root
	children []arena.Index<Node>
}

struct Tree {
	nodes arena.Arena<Node>             // owns every node
	root  arena.Index<Node>
}

func (t mut Tree) AddChild(parent arena.Index<Node>, value string) arena.Index<Node> {
	id := t.nodes.Insert(Node{value: value, parent: Some(parent), children: []arena.Index<Node>{}})
	t.nodes.GetMut(parent).Expect("parent exists").children.Push(id)
	return id
}

func (t mut Tree) Remove(id arena.Index<Node>) {
	node := t.nodes.Remove(id) ?? return         // already gone: nothing to do
	for _, child := range node.children { t.Remove(child) }
	if parent := node.parent {
		if p := t.nodes.GetMut(parent) { p.children.RemoveValue(id) }
	}
}
#
# func main() {
# 	nodes := arena.New<Node>()
# 	root := nodes.Insert(Node{value: "root", parent: None, children: []arena.Index<Node>{}})
# 	t := Tree{nodes: nodes, root: root}
# 	a := t.AddChild(t.root, "a")
# 	b := t.AddChild(a, "b")
# 	t.Remove(a)
# 	fmt.Println(t.nodes.Len(), t.nodes.Get(b))
# }
```

The parent link is the thing an owned pointer could not express, and here it is a field like any other.

`Remove` moves the node out, walks its children by their indices, and takes the node out of its parent's list. The indices the caller still holds for the removed subtree answer `None` from then on.

A node is never handed around on its own. A function that works on one takes the arena, or the tree, and the index. That is the one cost in writing.
