---
title: "7.4. Relinking"
description: "How to move a node out of a chain with take, and how to walk down a chain of optional pointers with one mut borrow to change a slot."
---
Taking a node out of a chain and putting it elsewhere is a move of the pointer. `take` leaves `None` behind, so no slot ever holds a pointer twice:

```snello title="pop.snello"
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
# 	len int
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
	s.len -= 1
	return Some(n.value)              // n is dropped at the end of the function
}
#
# func main() {
# 	s := Stack{head: None, len: 0}
# 	s.Push("a".Clone())
# 	s.Push("b".Clone())
# 	fmt.Println(s.Pop(), s.len)
# }
```

Walking down a chain of optional pointers to change one slot is a borrow that moves from slot to slot. `cur` is a `mut *Node?`, a mutable borrow of one slot. Each step rebinds it to a slot one level down:

```snello title="walk.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# struct Node {
# 	key int
# 	val string
# 	left *Node?
# 	right *Node?
# }
#
# struct Tree {
# 	root *Node?
# }
#
# func (t mut Tree) Insert(k int, v string) {
cur := mut t.root
for {
	n := cur ?? { *cur = Some(&Node{key: k, val: v, left: None, right: None}); return }
	if k < n.key {
		cur = mut n.left
	} else if k > n.key {
		cur = mut n.right
	} else {
		n.val = v
		return
	}
}
# }
#
# func main() {
# 	t := Tree{root: None}
# 	t.Insert(2, "two")
# 	t.Insert(1, "one")
# 	root := t.root ?? return
# 	left := root.left ?? return
# 	fmt.Println(root.val, left.val)
# }
```

The [binary search tree example](https://github.com/snello-lang/snello/blob/main/examples/bst/bst.snello) inserts, finds and deletes this way, with no node copied and no slot ever shared.
