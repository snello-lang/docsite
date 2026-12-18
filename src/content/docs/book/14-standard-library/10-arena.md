---
title: "14.10. arena"
description: "arena.Arena<T> owns values in slots and hands out an arena.Index<T> for each, a Copy value of two numbers that a struct, a slice or a map holds where a…"
---
`arena.Arena<T>` owns values in slots and hands out an `arena.Index<T>` for each, a `Copy` value of two numbers that a struct, a slice or a map holds where a pointer would go. `Get`, `GetMut` and `Remove` answer `None` for an index whose value was removed, however many values its slot has held since, because every slot carries a generation that a removal raises and an index remembers the one it was issued with. The package is generic Snello and nothing else, a slice of slots, a free list and a count. Chapter 13 is about it.

```snello ignore
a := arena.New<string>()
x := a.Insert("x")
fmt.Println(a.Get(x), a.Remove(x), a.Get(x))   // Some("x") Some("x") None
```
