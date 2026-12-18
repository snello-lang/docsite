---
title: "7.4. Relinking"
description: "How to move a node out of a chain with take, and how to walk down a chain of optional pointers with one mut borrow to change a slot."
---
Taking a node out of a chain and putting it elsewhere is a move of the pointer. `take` leaves `None` behind, so no slot ever holds a pointer twice:

```snello ignore
func (s mut Stack) Pop() string? {
	n := take(mut s.head) ?? return None
	s.head = n.next                   // moving a field out of the owned node n
	s.len -= 1
	return Some(n.value)              // n is dropped at the end of the function
}
```

Walking down a chain of optional pointers to change one slot is a borrow that moves from slot to slot. `cur` is a `mut *Node?`, a mutable borrow of one slot. Each step rebinds it to a slot one level down:

```snello ignore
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
```

The [binary search tree example](https://github.com/snello-lang/snello/blob/main/examples/bst/bst.snello) inserts, finds and deletes this way, with no node copied and no slot ever shared.
