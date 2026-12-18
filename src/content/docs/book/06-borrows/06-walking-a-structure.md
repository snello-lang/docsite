---
title: "6.6. Walking a structure"
description: "How to walk down a chain of pointers with one mut borrow, and why two mut borrows into one slice are refused."
---
Rule 5 is what makes pointer-chasing code possible. A borrow variable can be re-pointed at a borrow reached through itself. So a `mut` walk down a chain of `*Node?` slots is one loop:

```snello ignore
func (t mut Tree) Insert(k int, v string) {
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
}
```

Each `cur = mut n.left` ends the old borrow and starts one derived from it, with the same owner behind it. The type of `cur` is `mut (*Node?)`, a mutable borrow of an optional pointer. The same shape with `ref` is `Get`.

Two `mut` borrows into one slice at the same time are rejected, because the compiler cannot prove `i` and `j` differ:

```snello ignore
a := mut xs[i]
b := mut xs[j]                        // ERROR "xs[j] cannot change while it is borrowed"
```

Copy the needed values out first, then write. A tree's `Remove` that recurses clones a child list before recursing for exactly this reason. Two `mut` borrows of different fields of one struct are fine: the fields are known to be distinct.
