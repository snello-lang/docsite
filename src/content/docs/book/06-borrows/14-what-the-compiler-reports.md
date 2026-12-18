---
title: "6.14. What the compiler reports"
description: "How the compiler shows a refused borrow, and the messages it prints for each borrow rule, with what each one means."
---
A refusal is shown beside the program, each place marked: where the borrow was made, what may not be done while it is used, and the use that keeps it alive.

```text
main.snello:7:2: name cannot change while words borrows it

  6 | words.Push(ref name)
    | ---------- words borrows name here
  7 | name = "Bob".Clone()
    | ^^^^ changed here
  8 | print(len(words))
    |           ----- still used here

  use words for the last time before name is changed
```

## Changing or moving what is borrowed

| Message | When |
|---|---|
| `xs cannot change while it is borrowed` | a value is changed while a `ref` of it is still used |
| `n cannot change while it is borrowed` | a second `mut` borrow of a value, or of an element of one slice, is taken while the first is used |
| `n cannot be used while it is lent to be changed` | the owner is used while it is lent `mut` |
| `s cannot change while it is borrowed`, `s cannot be moved while it is borrowed` | a value is assigned or moved while a borrow of it is used |
| `s cannot change while it is borrowed`, `s cannot be moved while it is borrowed` | an operand or an argument a later one changes or takes: `s + next(mut s)`, `fmt.Println(s, taken(s))` |
| `i cannot change while it is borrowed` | a value a deferred call borrows is changed |
| `count cannot change while it is borrowed` | a place is put twice in a slice of `mut` borrows |
| `names[0] cannot be used while both may change it` | a value has a `ref` before its `mut` |
| `m cannot change while it is borrowed` | a borrow is passed beside the `mut` of the value it points into |
| `source cannot change while old borrows it` | what `take`, `replace` and `Pop` give is bound, returned or put in another value, and still holds what it was taken from |
| `v cannot be moved: it holds a borrow of itself`, `v.own cannot be changed: it holds a borrow of itself` | a value that borrows its own data is moved or changed |

## Changing through a `ref`

| Message | When |
|---|---|
| `push changes xs, and the call does not say so` | a `ref` is passed where a function asks for `mut` |
| `n.value is lent for reading, and this changes it` | a field is assigned through a `ref` |
| `t.nodes is lent for reading, and this changes it` | a `ref` receiver is changed |
| `h.m is lent for reading, and this changes it` | a `mut` borrow held in a field is lent to be changed through a `ref` of its value |
| `r is lent for reading, and this lends it to be changed`, `xs is lent for reading, and a part of it is lent to be changed` | `mut` is written of a `ref`, or of a piece of one |
| `mut needs a place, a variable or a field, element or *p of one: limit is not one`, `Warm lends its receiver mut, which needs a place, ...` | a constant is lent `mut`, or a `mut` method is called on one |
| `cannot bind mut through m[k]: ... use m.GetMut(k)` | a `mut` binding is made through a map read |

## A borrow that outlives its owner

| Message | When |
|---|---|
| `t is dropped before r, which borrows it`; `... at the end of the loop's pass ...`, `... where its block is left ...`, `... used in the next pass of the loop ...` | a borrow is used after the block, the pass or the path that drops its owner |
| `t is dropped before its borrow is last used` | a block's value borrows what the block declares |
| `u is dropped before names, which borrows it` | a `Push` through a `mut` borrow of `names` stores a borrow of something dropped first |
| `second is dropped before words, which borrows it` | a call kept a borrow in `words` |
| `text is dropped before words, which borrows it` | a value that holds `text` and a `mut` borrow of `words` is built |
| `short is dropped before kept, which borrows it` | a view is read out of a struct that holds `short` in another field |
| `t is dropped before p, which borrows it` | a value with a `Drop` borrows something dropped first |
| `t is dropped before the deferred call, which borrows it` | a deferred call borrows a local of an inner block |
| `... keeps a borrow of s.Clone(), which is dropped when the statement ends`, `this returns a borrow of ..., which is dropped when the statement ends` | a borrow of a temporary is kept or returned |
| `s ends with ..., so a borrow of it cannot be returned` | a borrow of a local is returned |
| `the result borrows m, and the signature does not say so` | a function returns a borrow its signature does not name |
| `the result borrows entry, and the signature does not say so` | a function returns what it read out of another parameter's value, from a local too |
| `Longest returns a borrow, and does not say whether of a or b` | a function with two borrowed parameters returns a borrow |
| `... keeps name after it returns, and its signature does not say so` | a function stores a borrow of one parameter in another, without `keep` |
| `cannot store a borrow of v.own in v: v is the caller's, which may change or free v.own while the borrow is kept` | a method makes the caller's value borrow its own data |
| `...; the function is too long to follow each of its paths: move a part of it into another` | a refusal in a function too long for the compiler to follow each path; in a shorter function, the paths might have shown there was none |

## `keep`

| Message | When |
|---|---|
| `keep is for a borrow: n is int, and nothing is lent there` | `keep` is written on a parameter that is not a borrow |
| `show has nowhere to keep text: it returns no borrow, and no mut argument holds one` | `keep` is written where the function has nowhere to keep it |
| `Names.Put keeps item, and Sink.Put does not say so: write keep there as well, or store a clone` | a method keeps more than its trait's declaration |

## Slices, arrays and maps of borrows

| Message | When |
|---|---|
| `two is dropped before words, which borrows it`, `two cannot change while words borrows it` | an owner a slice of borrows points at is dropped or changed while the slice is used |
| `words cannot change while head borrows it` | a slice of borrows is changed while a view of it is used |
| `... keeps word after it returns, and its signature does not say so` | a function stores another parameter's borrow in a slice it was lent |
| `local ends with ..., so a borrow of it cannot be returned`, `cannot spawn with words: ref string is a borrow` | a slice of borrows is returned with a borrow of a local, or given to a spawned task |
| `cannot declare pair without a value: [2]ref string has no zero value`, `make cannot fill a []ref string: ref string has no zero value` | an array or `make` would need a zero value for a borrow |
| `cannot use Push as a value: it keeps a borrow in its receiver, and a call through a value keeps nothing` | `Push` on a slice of borrows is used as a value |
| `one is dropped before names, which borrows it` | an owner a map's value or key borrows is dropped first |
| `name cannot change while counts borrows it`, `name cannot change while names borrows it` | an owner a map of borrows points at is changed |
| `local ends with ..., so a borrow of it cannot be returned`, `... keeps word after it returns, and its signature does not say so` | a map of borrows is returned, or stored in the caller's map |
| `mut string cannot be a map key: it does not implement Hash` | a `mut` borrow is used as a key |

## Pointers, channels and tasks

| Message | When |
|---|---|
| `a pointer cannot hold Line: it holds a borrow` | a type that holds a borrow is put behind a pointer |
| `a channel cannot carry a borrow` | a channel type carries a borrow |
| `a task cannot be given a borrow` | a borrow is passed to a spawned function |

## Closures, method values and deferred calls

| Message | When |
|---|---|
| `closure captures n by borrow and cannot be returned`, `... stored`, `... sent`, `... spawned` | a closure that borrows leaves its function |
| `closure size captures name by borrow and cannot be stored` | a closure that borrows is put behind a pointer, `&size` |
| `closure captures r by borrow and cannot be passed to store, which keeps f: assigned to k.f at ...` | a closure that borrows is passed to a function that keeps it |
| `cannot use store as a value: it keeps its parameter f, ...` | a function that keeps a parameter is used as a value |
| `a closure cannot keep its parameter f: ...` | a closure keeps its own parameter |
| `method On keeps its parameter f, ..., which the trait's On does not` | a method keeps more than its trait's declaration |
| `cannot store a borrow in r from inside a closure: r is declared outside it, ...`; `... and r outlives the closure` | a closure stores a borrow in a variable declared outside it |
| `a closure that borrows cannot be chosen by if or match, or come out of a block`, `... assigned with =`, `... copied to another variable` | a closure that borrows is not used where it is made |
| `cannot use Put as a value: it may keep what v borrows in what it is given mut, and a call through a value keeps nothing` | a method that keeps a borrow is used as a value |
| `cannot use First as a value: its result borrows its receiver, which a call through a value does not name` | a method whose result borrows its receiver is used as a value |
| `applied's U cannot hold ref string: it holds a borrow, which applied may make of something that ends first` | a function given to a generic one makes a borrow of a value of its own |
| `a deferred call borrows only a whole variable or a field of one, one that is a borrow or holds none: ref xs[0] is not one`, `a deferred call cannot call g: it is a closure that borrows` | a deferred call borrows an element, or calls a closure that borrows |
| `a deferred call reads what it prints when it runs, after the defer statement drops of(...): keep of(...) in a variable first, and print from it` | a deferred print reads a part of a value the statement made |
