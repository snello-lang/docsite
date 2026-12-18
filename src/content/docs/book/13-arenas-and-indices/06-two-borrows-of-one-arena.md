---
title: "13.6. Two borrows of one arena"
description: "Why two values of one arena cannot be changed through two borrows at once, and the idiom that reads values out first, then writes."
---
`GetMut` lends the arena `mut` for as long as the borrow it returns lives. So two values of one arena cannot be changed through two borrows in one expression: the compiler cannot know the two indices differ. The idiom is to read what is needed out as values first, then write:

```snello
# package main
#
# import (
# 	"arena"
# 	"fmt"
# )
#
# struct Entry {
# 	key  string
# 	prev arena.Index<Entry>?
# 	next arena.Index<Entry>?
# }
#
# struct Cache {
# 	slots arena.Arena<Entry>
# }
#
# func main() {
# 	c := Cache{slots: arena.New<Entry>()}
# 	first := c.slots.Insert(Entry{key: "a", prev: None, next: None})
# 	s := c.slots.Insert(Entry{key: "b", prev: Some(first), next: None})
e := c.slots.Get(s).Expect("live")
prev, next := e.prev, e.next                // Index is Copy; the borrow of e ends here
if p := prev { c.slots.GetMut(p).Expect("live").next = next }
# 	fmt.Println(c.slots.Get(first).Expect("live").next == None)
# }
```

The borrow `Get` returns is tied to the arena's borrow, as [Returning a borrow](/book/06-borrows/08-returning-a-borrow/) describes. So it cannot be stored or returned past the arena. The index can, and is what a structure stores.
