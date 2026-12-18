---
title: "6.4. The rules"
description: "The six rules the compiler checks for every borrow, with what each one refuses and how to write the code so it compiles."
---
The compiler enforces six rules. They are why you never write down how long a borrow lasts: every borrow has an obvious owner, and the compiler finds it.

1. **A borrow lives inside one function, from its creation to its last use.** A borrow passed to a callee ends when the callee returns. The compiler computes this; nothing is written.
2. **A borrow cannot be stored or sent.** Not in a field of an owned struct, not in a map or behind a pointer, not on a channel, not captured by `spawn`. A struct, a slice or a closure that holds a borrow is itself a borrow, and obeys the same rules.
3. **A borrow ends with the call it was lent to, unless the signature says otherwise.** A borrow can be returned from one obvious source with nothing written: the receiver, for a `ref` or `mut` method, or the only borrowed parameter. For anything else, returned or stored, the parameter is marked `keep` ([keep: a borrow used after the call](/book/06-borrows/09-keep-a-borrow-used-after-the-call/)).
4. **Any number of `ref`, or exactly one `mut`.** While a value is borrowed `mut`, nothing else may look at it, including its owner. While it is borrowed `ref`, any number of other `ref` borrows may exist, but nothing may change it. That holds whether it is given a value alone or as one of several: `x, n = two()` while `r := ref x` is used is refused as `x = s` is, `x cannot change while r borrows it`.
5. **A borrow passes on narrower or equal.** A `mut T` can be handed to a function wanting `ref T` or `mut T`; a `ref T` only as `ref T`. The next section has the details.
6. **The owner outlives every borrow.** This follows from the others: a borrow never leaves the function that can see its owner, except by rule 3, where the signature tells the caller what it must keep in place.

## Passing a borrow on

Rule 5 has these consequences:

- **A borrow of a borrow is a borrow of its target.** `ref r` of a `ref int` is a `ref int`, a copy of the borrow. `ref m` of a `mut int` is a `ref int` too. So a function over borrowed items takes `func(x ref int) bool`, whether the items are owned or lent.
- **`mut` of a borrow is refused**, since it would widen a `ref` or give two `mut` borrows of one value. The exception: `mut m` of a `mut int` is `m`'s borrow lent on.
- **A borrow passes for a borrow of a type its value is assignable to.** With `type IDs []int`, `ref ids` of an `IDs` is a `ref []int`, as `ids` passes for a `[]int`.
- **A borrow of a field or element can be taken from a borrow of the whole.** A borrow variable may be reassigned to a borrow derived from itself.
- **What a `ref` reaches is read-only all the way down**, including a `mut` borrow held in a field it reaches. With `r ref K`, and `K`'s `m` a `mut` borrow:
  - `r.m.s = x` is refused: `r.m.s is lent for reading, and this changes it`.
  - `(*r.m).Push(x)` is refused, `(*r.m) is lent for reading, and this changes it`, and so is `grow(r.m)` for a `grow` that takes `mut`, `r.m is lent for reading, and this changes it`. This holds generic or not.

  Every other reader of what `r` shares would see the change.
- **Writing `mut` does not widen a `ref`.** `mut r`, where `r` is a `ref`, and `mut xs[0:2]`, where `xs` is a `ref []int`, are refused. `mut xs[0:2]` of a slice the function owns, or holds `mut`, lends that piece for changing.

### Ranging over a slice of `mut` borrows

- **Reached through a `ref`**, a range gives each element as a `ref`: `for x := range ref xs` reads what each points at.
- **Over such a slice the function owns or holds `mut`**, `for x := range xs` gives each as a `mut` borrow and lends the slice `mut` for the loop. Nothing else may read the slice meanwhile: it still holds each `mut` borrow, and anything reading through it would see the change.
- **A loop that binds only the index**, `for i := range xs`, or pieces it only reads, lends the slice `ref`, so the body may read `xs[i]`.

### A `mut` view of a slice

The view `mut xs[0:2]` belongs to the function. Anywhere in the function while the view is used, you may:

- give it to a call, `sort(mut xs[0:2])`;
- keep it in a variable, `v := mut xs[0:2]`;
- walk it, `v = mut v[1:]`.

It is never returned, alone or in a tuple or struct. It is never stored in what the caller owns, `c.rest = mut c.rest[1:]`. To give a view back, return the bounds, or the slice it views.

## Temporaries

Rule 6 reaches one value the others do not name: a **temporary**, a value no variable holds, such as the result of `s.Clone()` in `s.Clone().Trim()`. A temporary is dropped when its statement ends. A borrow of it can be used inside the statement, `fmt.Println(s.Clone().Trim())`, ranged over or matched on, but not kept in a variable or returned:

```snello ignore
t := s.Clone().Trim()                 // ERROR "t keeps a borrow of s.Clone(), which is dropped when the statement ends"
```

Bind the clone first, `c := s.Clone(); t := c.Trim()`. Then `t` borrows `c`, which lives to the end of the scope.

These are not temporaries:

- **A literal.** `t := "  lit  ".Trim()` is fine, since the literal lives for the whole program.
- **A string an `if` or a `match` chooses among literals**, `t := id(if c { "a" } else { "b" })`, whose bytes are the literal's.

A number an `if` chooses is copied into the `if`'s value, which is a temporary.

A temporary's fields and elements are places in it. They are read and lent where they are, `len(row().tags)`, `grow(mut row().tags)`, and dropped with it once. None is moved out of it ([Moving out of a container](/book/05-ownership/05-moving-out-of-a-container/)). They die with the temporary, and so does what a pointer the statement made points at. A borrow of any of them is a borrow of the temporary, kept nowhere:

```snello ignore
n := boxed().name.Trim()              // ERROR "n keeps a borrow of boxed(), which is dropped when the statement ends"
var r ref Row = boxed()               // ERROR "r keeps a borrow of boxed(), which is dropped when the statement ends"
```

The second has no `ref` written, but a `ref Row` made from the `*Row` the call returns borrows it all the same. Bind the pointer first, `p := boxed()`, and borrow from `p`.

## What a value holds

What a value holds is what it is made of, followed through every step that makes it.

- **A tuple, a struct or a variant made of a borrow of a temporary holds that borrow.** So `a, b := (ref mk(), 1)` may use `a` only within its statement. `a, b := (p, 1)` gives `a` what `p` holds, kept as long as `p`'s owner lives.
- **A call's result holds what the argument it borrows from holds.** A local passed where a borrow is wanted and returned through the call, `return at(x)`, is a borrow of the local, refused as `ref x` is.
- **A borrow given where a borrow is wanted, or `ref x` written of a borrow variable, is `x`'s borrow passed on.** `rr := ref x` holds what `x` holds, a copy of its borrow, and `x` may be given another value or dropped under it.
- **What a loop or a pattern binds through a borrow** follows the same rule. `for _, x := range mk().Split(",")` and `match ref Pair(mk(), "lit")` give bindings that point into the value `mk()` made: usable inside the statement and kept nowhere. `for _, x := range p.Split(",") { return x }` returns what `p` lends.

## Rule 4 in practice

Rule 4 is the one you will meet first. A method with a `mut` receiver creates a `mut` borrow, so a `ref` held across the call is a conflict:

```snello compile_fail title="push.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# func main() {
xs := []int{1, 2}
r := ref xs
xs.Push(3)                            // ERROR "xs cannot change while r borrows it"
fmt.Println(r)
# }
```

Move the `Println` before the `Push`, or the `Push` before the `ref`, and it compiles: the borrow `r` ends at its last use. The message names both ends: `r borrows xs here` under the line that created `r`, and `still used here` under the use that keeps it alive.

Arguments are evaluated before the receiver is borrowed. So `xs.Push(len(xs))` and `xs.Insert(xs.Pop() ?? 0, 2)` are fine: the borrow each argument takes is over before `Push` takes its `mut`.

The same rule is why:

- a slice cannot be grown while a borrow of an element is live;
- a map cannot be changed while it is being ranged;
- an iterator cannot be invalidated.

Each of those is a write during a read, and the compiler rejects it.

A value chosen at run time borrows from every place it may come from. `x := if c { ref s } else { ref z }` holds both `s` and `z`, as `match` does over its arms and `o ?? ref z` over both sides. So neither may change while `x` is used, and `return if c { s } else { ref z }` is refused when `z` is a local.

A borrow a call returns stays lent while it is passed along. In `fmt.Println(m.Get("a"), m.Remove("b"))`, the first argument still points into `m` when `Remove` would change it, which could move the very entry being printed. So the call is refused: `m cannot change while it is borrowed`. Print the borrow in a statement of its own, or turn it into text first, `fmt.Println(fmt.Sprint(m.Get("a")), m.Remove("b"))`. A borrow read into a value before the call takes its `mut` is over, so `m.Insert("b", *(m.Get("a") ?? ref 0) + 1)` is fine.

While a value is lent `mut`, the owner may not even read it: `a := mut n; fmt.Println(n); *a += 1` is `n cannot be used while a may change it`.
