---
title: "A.4. Declarations"
description: "The forms of Snello's declarations: types, functions, variables and constants, parameters, match arms, spawn and defer."
---
- `struct Name impl A, B { fields }`, `enum Name { variants }`, `trait Name { ... }`, `type Name T`, `func`, `var`, `const`. The `impl` list comes after the name and its type parameters, or after the type a `type` declaration names, `type Celsius f64 impl fmt.Stringer`. A field is `names Type`, or `names Type = defaults` with one constant per name ([Default field values](/book/23-default-field-values/)). Attributes, `@` and a constant, follow a field's type and defaults, a variant, or a struct's or enum's name, type parameters and `impl` list, before its body: `Port int = 80 @json.Name("port")`, `struct Options @Usage("options") { Port int @json.Name("port") }` ([Attributes](/book/25-attributes/)). A function of a type is `func Type.Name(params) results`, `func Pair<A, B>.Of(...)` on a generic type ([Functions of a type](/book/26-functions-of-a-type/)).
- `var` and `const` declare one name list per keyword: `var x, y int = 1, 2`.
- Parameter names and types: in `func(from, to NodeID, w int)` the names before a type share it; in `func(T, U) V` the identifiers are types. An identifier followed by a comma is decided by what ends its group.
- An array length is a constant expression of an integer type: `[4]int`, `[N]byte`, `[2 * N]int`.
- The last parameter may be variadic, `xs ...T` or `xs ...ref T`, and `...` after a call's last argument passes a slice as it, `f(a, xs...)`.
- A `const` takes a constant expression: literals, constants, the operators and conversions between number types, folded by the compiler.
- A match arm is `pattern [if guard] => body`, ended by a comma or a newline. A `match` with no value, `match {`, has arms `condition => body`, and its last arm is `_ => body`. A `return` gives one value, in an arm as anywhere: several are one tuple, `return (n, right)`, and in an arm a comma after the value ends the arm.
- `spawn` and `defer` take a call. `spawn` at the start of a statement starts a task and gives nothing; written where a value is wanted, `h := spawn f(x)`, it gives a `task.Handle<T>` ([Tasks that fail](/book/28-tasks-that-fail/)). `for range ch {` ranges with no variable.
- One name on the left of `:=` or `=` takes one expression on the right; a list takes a list, `a, b := b, a`.
- An `if` used as an expression has an `else`.
