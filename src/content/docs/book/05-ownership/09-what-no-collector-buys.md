---
title: "5.9. What no collector buys"
description: "What freeing each value where its owner dies buys over a garbage collector: memory that is only what is live, and no pauses, measured against Go and Rust."
---
Freeing every value on the line its owner dies is not only about leaks. It changes two numbers a program with a collector cannot control: how much memory it holds, and how long it can stall.

A memory benchmark shows both. It keeps a tree of a million nodes alive the whole run. Beside it, it runs two thousand rounds that each build a small tree, walk it and drop it:

```snello
# package main
#
# struct Node {
# 	left  *Node?
# 	right *Node?
# }
#
# func build(depth int) *Node {
# 	if depth == 0 {
# 		return &Node{left: None, right: None}
# 	}
# 	return &Node{left: Some(build(depth - 1)), right: Some(build(depth - 1))}
# }
#
# func count(n ref Node) int {
# 	total := 1
# 	if l := n.left {
# 		total += count(l)
# 	}
#
# 	if r := n.right {
# 		total += count(r)
# 	}
# 	return total
# }
#
// round builds a small tree, counts it, and frees it on the way out.
func round() int {
	t := build(12)
	return count(t)
}
#
# func main() {
# 	round()
# }
```

`t` dies at the closing brace, so the eight thousand blocks of one round are the next round's. Nothing piles up, and nothing has to walk the live tree to find out what is dead.

Here is the same program in Snello, Go and Rust, measured on an eight-core arm64 laptop:

| | Snello | Go | Rust |
|---|---|---|---|
| Peak memory | 33 MB | 78 MB | 34 MB |
| Mean round | 103 µs | 96 µs | 177 µs |
| Rounds over twice the mean | none | 178 of 2,000, up to 0.7 ms | none |

- **Memory is what is live.** Snello's peak is the live tree. Go's is 2.4 times it: its collector lets garbage reach about the size of the live heap before a cycle.
- **No pauses.** Every Snello round costs the same, since each pays for its own frees as it goes. About one Go round in eleven takes over twice the mean, the rounds a collection runs in.
- **The cost is per object.** Go's mean round is faster: allocating from a collector's heap is a pointer bump, and freeing is batched. Snello pays a call to the allocator for each node, as Rust does. But the runtime's allocator keeps a list of free blocks of each size on every thread, so the call is a few instructions, and the mean round is within a tenth of Go's.
