---
title: "18.3. What the compiler refuses, and what to write"
description: "Every way of making the zero of a type that has none, the message the compiler gives for it, and what to write instead."
---
Every way of making the zero of a type that has none is refused, each with what to write instead:

| Refused | Message | Write instead |
|---|---|---|
| `var m sync.Mutex<int>` | `cannot declare m without a value: sync.Mutex<int> has no zero value; give it one, or declare it sync.Mutex<int>?` | `m := sync.NewMutex(0)` |
| `Box{n: 1}`, where `Box` has a field `p *int` | `missing field p in a Box literal: *int has no zero value; name it, or give it a default in Box` | `Box{p: &x, n: 1}` |
| `sync.Mutex<int>{}` | `cannot build a sync.Mutex<int> with a literal: it has no zero value, and its field box is not exported; use its package's functions` | `sync.NewMutex(0)` |
| `[2]*int{&a}` | `too few elements for [2]*int: 1 of 2, and *int has no zero value for the rest` | `[2]*int{&a, &b}` |
| `make([]*Node, n)` | `make cannot fill a []*Node: *Node has no zero value; use make([]*Node, 0, n) and Push` | `make([]*Node, 0, n)`, then `Push` |
| `print(m[k])`, the map's values `*Node` | `cannot read m[k]: *Node has no zero value for a key the map does not hold; use m.Get(k)` | `m.Get(k)`, a `ref *Node?` |
| `m[k].n = 5`, the map's values `Box` | `cannot write through m[k]: Box has no zero value for a key the map does not hold; use m.GetMut(k)` | `if b := m.GetMut(k) { b.n = 5 }`, or `m[k] = Box{...}` whole |
| `sync.Counter(c)`, `c` of a type declared over it | `cannot convert MyC to sync.Counter: sync.Counter has no zero value, so it converts to and from no other type` | `sync.NewCounter(n)` |
| `take(mut b.p)`, `b.p` a `*int` | `cannot take b.p: *int has no zero value to leave behind; replace(mut b.p, value) leaves value in its place` | `replace(mut b.p, &x)` |

## A value that depends on a condition

A value that depends on a condition is built where it is declared, with an `if` or a `match` expression, rather than declared first and assigned on every path:

```snello title="condition.snello"
# package main
#
# import (
# 	"fmt"
# 	"sync"
# )
#
# func main() {
# 	limit := 3
lock := if limit > 2 { sync.NewMutex(limit) } else { sync.NewMutex(0) }
# 	fmt.Println(*lock.Lock().Get())
# }
```

## A link that may point at nothing

A link that may point at nothing is an optional, given a value later:

```snello title="link.snello"
# package main
#
# import (
# 	"fmt"
# 	"rc"
# )
#
# struct Node {
# 	name string
# 	next *Node?
# }
#
# func main() {
# 	root := rc.New(Node{name: "root".Clone(), next: None})
var parent rc.Weak<Node>?
fmt.Println(parent.IsNone())
parent = Some(root.Downgrade())
if w := ref parent {
	fmt.Println(w.Upgrade().IsSome())
}
# }
```

## A map of values without a zero value

A map of values without a zero value is written as any map is, `m[k] = v`, and read with `Get`, which says whether the key is there:

```snello title="map.snello"
# package main
#
# import (
# 	"fmt"
# 	"sync"
# )
#
# struct Account {
# 	owner string
# 	lock  sync.Mutex<int>
# }
#
# func main() {
# 	accounts := map[string]Account{}
accounts["ada"] = Account{owner: "ada".Clone(), lock: sync.NewMutex(5)}
if acct := accounts.Get("ada") {
	fmt.Println(acct.owner, *acct.lock.Lock().Get())
}
# }
```

## Generic code

Generic code is checked once for every type argument, so a type parameter has no zero value. Inside `func f<T>()`, `var x T` and `make([]T, n)` are refused. `var x T?` is the way to hold a `T` that may not be there yet.
