---
title: "1.2. What a Snello program is made of"
description: "The parts of every Snello program: packages, structs, enums and match, ownership and borrows, optional values, results and Drop."
---
A program is a package of functions, structs and enums:

- A struct holds fields.
- An enum holds one of several variants, each with its own data.
- `match` takes an enum apart, and must handle every variant.

## Ownership

A value has one owner at a time. Passing it to a function, or storing it in a field, moves it, and the old name is dead. Copying is explicit, by `Clone`, except for the small values marked `Copy`, which copy silently.

A function says on each parameter what it does with the value:

| The function | Takes the value as |
|---|---|
| only looks at it | `ref` |
| changes it in place | `mut` |
| keeps it | the value itself |
| still uses a borrow after it returns, in its result or in what it was given to fill | `keep` |

These words, on the parameter, and at the call site for `mut`, are the whole of what you write about ownership.

## Absence, failure and clean-up

- Absence is a value of type `T?`, never a null.
- A failure is a `Result`, and `?` passes it up.
- A `Drop` method runs when a value's owner is done with it. So a file closes itself, and a temporary directory removes itself, on every path out of a function, including a panic.
