---
title: "6.11. Slices of borrows"
description: "A slice of borrows, []ref string or []mut T, holds views without copying: what it borrows, how stores and reads work, and what it may not do."
---
A slice may hold borrows. `[]ref string` is a slice of views: each is a pointer and a length into a string something else owns. It is what `Fields` and `Split` return, and a type a program writes for itself. A tokenizer that hands back views of its input copies no token:

```snello title="words.snello"
# package main
#
# import (
# 	"fmt"
# )
#
func words(s ref string) []ref string {
	out := []ref string{}
	for _, w := range s.Fields() {
		out.Push(w)
	}

	return out
}

# func main() {
line := "to be or not".Clone()
ws := words(ref line)
fmt.Println(len(ws), *ws[0], *ws[3])  // 4 to not
# }
```

```text
4 to not
```

The slice owns its elements, the borrows, and not what they borrow. So it is a borrow itself: **a slice of borrows borrows every owner its elements borrow**, each until the slice is last used.

Nothing says so in the source. No lifetime is written on the slice, on a struct that holds one, or on a function that returns one. The compiler follows each store, and refuses what would leave a view of something that is gone or changed:

```snello compile_fail title="dropped.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# func main() {
# 	one := "one".Clone()
views := []ref string{ref one}
{
	two := "two".Clone()
	views.Push(ref two)               // ERROR "two is dropped before views, which borrows it"
}
fmt.Println(views)
# }
```

```snello compile_fail title="changed.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# func main() {
# 	one := "one".Clone()
# 	two := "two".Clone()
views := []ref string{ref one}
views.Push(ref two)
two = "three".Clone()                 // ERROR "two cannot change while views borrows it"
fmt.Println(views)
# }
```

What follows from that one sentence:

- **Every store adds.** A literal's elements, `Push`, `Insert`, `Extend`, `Copy` and `xs[i] = r` each add what they store to what the slice holds. That holds for a store into the slice, into a slice that is an element of another, `lines[0].Push(w)`, or through a `mut` borrow of it.
- **No store takes anything away**, since the compiler does not tell one element from another. After `xs[0] = ref b`, the slice holds `b` and still what it held. Only giving the variable a new value lets go, `xs = []ref string{}`. `Clear`, `Pop`, `Truncate` and `Remove` do not. So a buffer of views filled again on each pass of a loop is a new slice each pass.
- **An element read out is a view of its owner, not of the slice.** `w := views[0]` copies a pointer and a length. So `views` may be pushed to, sorted or given a new value while `w` is used. `First`, `Last`, `Pop`, `Remove` and a range give the same, and `views.Clone()` is a second slice of the same views.
- **A view of the slice keeps it lent.** `views[0:1]` points into the slice's own elements and keeps it lent: `views cannot change while head borrows it`.
- **It ranges as any slice.** `for i := range views` gives the indexes, `for _, w := range views` each view, `for i, w := range views` both. The loop lends the slice and consumes nothing. Over a slice of slices of views, `for _, ws := range lines`, each `ws` is a `ref` of the inner slice, which `lines` still has after the loop.
- **It is a borrow in every other way:**
  - It is returned as a borrow is, as `words` above is tied to `s`.
  - A struct with a field of it holds a borrow. It may hold a slice of itself beside one, a tree of views: `struct Node { kids []Node; tok ref string }`.
  - It goes into no channel or pointer, and to no spawned task.
  - A closure stores no borrow in a slice declared outside it, by `Push` as by an assignment: `cannot store a borrow in words from inside a closure`.
  - `Push`, `Insert`, `Extend` and `Copy` are called on a slice of borrows and never used as values: `cannot use Push as a value`, and `why: it keeps a borrow in its receiver, and a call through a value keeps nothing`.
  - What `take` and `replace` give holds what the slice held, wherever the value goes.
  - Through a `mut` borrow of the slice it is the same. `last := words.Pop() ?? return`, with `words mut []ref string`, holds what the caller's slice held and not the slice, so `words.Insert(0, last)` puts it back.
- **Lent to a function**, `ref []ref string` reads it. Lent `mut`, the function may sort it, swap its elements and push what it already holds. It stores in it no borrow of another parameter, nor an element read out of another parameter's slice, `into.Push(from[0])`, unless that parameter is marked `keep`. `func add(words mut []ref string, word ref string)` that pushes `word` is `add keeps word after it returns, and its signature does not say so`. Return the slice instead, as `words` does, or write the function generically, `func put<T>(xs mut []T, x T)`, whose shared `T` says that `x` goes into `xs`.

A slice of `mut` borrows, `[]mut T`, is a batch of places to change. A place is in it once: `count cannot change while it is borrowed`. The places stay lent `mut` while the slice is used:

```snello title="counts.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# struct Count {
# 	n int
# }
#
# func main() {
first, second := Count{n: 1}, Count{n: 2}
counts := []mut Count{mut first}
counts.Push(mut second)
counts[0].n = 10
for _, c := range counts {
	c.n += 1
}

fmt.Println(first.n, second.n)        // 11 3
# }
```

```text
11 3
```

A range over it gives each element as a `mut` borrow, and lends the slice `mut` for the loop. Reached through a `ref`, `for _, c := range ref counts`, the elements come as `ref`s, since nothing is changed through a `ref`.

An array holds borrows the same way: `[2]ref string{ref a, ref b}` and `[2]mut Count{mut first, mut second}`. A borrow has no zero value, so:

- an array of borrows is declared with its elements: `cannot declare pair without a value`, and `why: [2]ref string has no zero value`;
- `make` fills no slice of them: write `make([]ref string, 0, n)` and `Push`.

A view costs two words, whatever it views. The [tokens example](https://github.com/snello-lang/snello/tree/main/examples/tokens) is a tokenizer written this way.
