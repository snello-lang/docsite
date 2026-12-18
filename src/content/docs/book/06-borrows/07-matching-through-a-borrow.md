---
title: "6.7. Matching through a borrow"
description: "What match, an if binding and ?? bind when they look through a borrow, and how long the bindings keep the value lent."
---
A `match`, an `if` binding and `??` bind what is inside the value they look at, and the binding keeps the borrow of the value.

- **On a borrow variable**, the bindings are borrows of the same kind. Through `s mut Slot`, `Full(p)` makes `p` a `mut Point`, and `p.Shift(1, 1)` changes the point in the slot.
- **On a place reached through a borrow**, such as `t.nodes[id].parent` inside a method on `t mut Tree`, a binding copies what `:=` would copy and borrows the rest. `if parent := t.nodes[id].parent` makes `parent` a plain `NodeID`, free to index `t.nodes` again. `if n := t.nodes[id].next` makes `n` a `mut *Node` that keeps `t.nodes` lent.
- **To change a `Copy` payload in place**, write the borrow out, as a call does: `match mut xs[0] { Full(n) => *n += 1, Vacant => {} }`.
- **An option a call returns lends what the call lent.** `if v := a.Get(i)` keeps `a` lent for as long as `v` is used, exactly as `v := a.Get(i).Expect("there")` does. So removing from `a` inside the body is refused while `v` is still to be read.
- **A function's result lends the argument passed to its one borrowed parameter**, wherever that parameter stands. `if v := pick(0, ref m)` keeps `m` lent, as a method's result keeps its receiver.
- **The `else` branch and the `None` arm hold nothing**, since the binding is not in scope there.

A `mut` binding through a map read is refused. `m[k]` for a key the map does not hold reads the zero value, and a write to it would go nowhere: `cannot bind mut through m[k]`, and `why: a key the map does not hold reads the zero value`. Use `m.GetMut(k)`.

`Expect`, `Unwrap` and `UnwrapOr` take the optional or `Result` they open, as `Close` takes a file. So `o.Expect("present")` moves `o` unless its type is `Copy`.
