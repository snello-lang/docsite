---
title: "3.2. Variables"
description: "Declaring variables with := and var, zero values, assignment, package variables, and what assigning a value to a new name does."
---
A variable is declared with `:=` or with `var`:

```snello
# package main
#
# struct Stack {
# 	items []int
# }
#
# func main() {
count := 0
var x, y int = 1, 2
path := []string{}
s := Stack{}            // zero value: every field at its zero value
# }
```

## Declaring a variable

- `:=` declares a variable and infers its type from the value.
- `var` declares a variable with its type written out.
- A variable declared without a value starts at its type's zero value: `0`, `false`, `""`, `None`, an empty slice or map, or a struct with every field at its zero value.

A type whose zero would be empty has no zero value: a pointer, a channel, or a type with a `Drop`. A variable of such a type is declared with its value. [Which types have a zero value](/book/18-no-empty-values/02-which-types-have-a-zero-value/) says which, and why.

Assignment is `=`. Compound assignment is `+=`, `-=` and the rest.

`const` declares a value the compiler computes, as [Constants](/book/03-basics/03-constants/) says.

## Package variables

A `var` at the top level of a file is a package variable:

- Every task of the program can read it, and none can assign it.
- A value that must change while shared is held in a `sync.Counter`, a `sync.Atomic` or a lock, as [Package variables](/book/10-concurrency/07-package-variables/) says.
- Its initializer may be a call, which runs once, the first time the variable is used.

## Assigning to a new name

Assigning a value to a new name hands the value over.

- For a number or a `bool`, nothing is lost: `y := x` leaves both names usable.
- For a string, a slice, a struct, or anything else that owns memory, `t := s` moves the value to `t`, and `s` cannot be used afterwards.

[Ownership](/book/05-ownership/) explains the rule. Most code never meets it, because a value usually flows forward, from where it is made to where it is needed.
