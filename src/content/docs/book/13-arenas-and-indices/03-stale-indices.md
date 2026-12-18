---
title: "13.3. Stale indices"
description: "How an arena catches an index whose value was removed, and why an index must stay with the arena that issued it."
---
Every slot in the arena has a generation. An `Index` remembers the generation its slot had when the value went in. `Remove` empties the slot and raises its generation. From then on every copy of the old index fails the comparison, however many values the slot has held since:

```snello
# package main
#
# import (
# 	"arena"
# 	"fmt"
# )
#
# func main() {
# 	a := arena.New<string>()
# 	x := a.Insert("x")
# 	y := a.Insert("y")
# 	_ = x
stale := y
fmt.Println(a.Remove(y), a.Len(), a.Get(stale))   // Some("y") 1 None
fmt.Println(a.Remove(stale))                       // None

w := a.Insert("w")                           // reuses y's slot
fmt.Println(a.Get(w), a.Get(stale), w == stale)                      // Some("w") None false
# }
```

```text
Some("y") 1 None
None
Some("w") None false
```

The slot is reused, so an arena that inserts and removes for a long time does not grow. The stale index still answers `None`, so the reuse is safe. A zero-valued `Index`, `var i arena.Index<string>`, names nothing in any arena.

What a pointer makes a crash or a silent corruption, an arena makes an `Option` the program handles:

- a `match`;
- an `if` binding;
- or `Expect`, where a stale index would be a bug worth a panic with a message.

The check is one comparison per lookup, and it is a runtime check, not a compile-time one. The compiler proves who owns a value; it cannot prove an index is live. Code that keeps indices across removals handles `None`.

## An index belongs to its arena

An index belongs to the arena that issued it, but its type says only the element type. An `Index<string>` from one `Arena<string>` used on another `Arena<string>` is not refused. It names whatever that arena holds in the same slot on the same generation, a value it has nothing to do with, which `Remove` would take out.

Keep each index with its arena, as a field beside it or in a structure that owns both. The arena libraries of other languages leave the same rule to the program.

## Printing an arena

An arena prints the values it holds, in the order of their slots: `fmt.Println(a)` prints `arena[y z]`.
