---
title: "18.4. replace"
description: "replace(mut place, v) moves a value out of a field or an element and leaves v in its place, for every type, where take needs a zero value."
---
`take(mut place)` moves a value out of a field or an element and leaves the type's zero value behind, so it works only for a type that has one. `replace(mut place, v)` moves the value out and leaves `v`, so the place is never empty, and it works for every type. It is Rust's `mem::replace`:

```snello title="replace.snello"
# package main
#
# import (
# 	"fmt"
# 	"sync"
# )
#
# struct Node {
# 	name string
# 	next *Node?
# }
#
# struct Account {
# 	owner string
# 	lock  sync.Mutex<int>
# }
#
# func main() {
a := Account{owner: "ada".Clone(), lock: sync.NewMutex(10)}
old := replace(mut a.lock, sync.NewMutex(20))
fmt.Println(*old.Lock().Get(), *a.lock.Lock().Get())
// 10 20
head := Node{name: "head".Clone(), next: Some(&Node{name: "tail".Clone(), next: None})}
rest := replace(mut head.next, None)
if r := rest {
	fmt.Println(head.name, "then", r.name)
}
// head then tail
# }
```

```text
10 20
head then tail
```

## The place

The place is a variable, or a field, element or `*p` of one, written `mut`.

A call's result, a constant or a byte of a string is not a place, since what is moved out of it, or into it, would be lost with it. `replace` and `take` refuse it: `replace needs a place, a variable or a field, element or *p of one: f() is not one`.

The value is moved in as an assignment moves it. The old value is the caller's, dropped where its new owner drops it.
