---
title: "8.5. ??: a value or an exit"
description: "x ?? else gives the value inside an optional or a result, or runs else: a value of the inside's type, or a return, break or continue."
---
`x ?? else` yields the value inside `x` when it is `Some` or `Ok`, and otherwise evaluates `else`. The `else` is one of:

- an expression of the inside's type;
- a `return`, `break` or `continue`;
- a block ending in one of those.

```snello ignore
n := take(mut s.head) ?? return None
text := kv.Get(ref key) ?? return Err(Missing(key))   // key moves only if the else runs
at := cur ?? break
n := cur ?? { *cur = Some(&Node{key: k, val: v, left: None, right: None}); return }
```

`??` sits below every other operator and groups to the right: `a ?? b == c` is `a ?? (b == c)`.

Through a borrow, `??` yields the same borrow of the inside. So `cur ?? ...` on a `mut (*Node?)`, a mutable borrow of an optional pointer, is a `mut *Node`. That is what walking a tree needs ([Walking a structure](/book/06-borrows/06-walking-a-structure/)).
