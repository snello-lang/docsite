---
title: "13.1. An index instead of a pointer"
description: "Linked data as a container that owns every node and links that are numbers, written by hand, and the one hole it leaves."
---
The container owns every node. A link is a number, the node's place in the container. A number has nothing for the ownership rules to say about it: it is `Copy`, it goes in a struct, a slice or a map, and it crosses a task.

Following a link is indexing the container. Dropping the container drops every node at once, in one allocation's worth of work rather than one per node.

Written by hand, that is a slice and an index type:

```snello
# package main
#
# import "fmt"
#
type NodeID int

struct Node {
	value    string
	parent   NodeID?       // None for the root
	children []NodeID
}

struct Tree {
	nodes []Node           // owns every node
}
#
# func main() {
# 	t := Tree{nodes: []Node{{value: "root", parent: None, children: []NodeID{1}}, {value: "leaf", parent: Some(NodeID(0)), children: []NodeID{}}}}
# 	fmt.Println(t.nodes[1].value, t.nodes[1].parent)
# }
```

It works, and it has one hole. Remove a node and reuse its slot for another. Every `NodeID` still pointing at the slot now names the wrong node, without a word from anyone. That is the use-after-free of a pointer, back as a logic error. The standard library's arena closes it.
