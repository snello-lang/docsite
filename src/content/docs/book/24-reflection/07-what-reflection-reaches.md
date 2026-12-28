---
title: "24.7. What reflection reaches"
description: "Which fields and variants a reflecting function reaches, what Reflect opens, and the types that grow without end, which are refused."
---
A reflecting function reaches what code written by hand where it stands could reach:

- **Every field of a type of its own package, and the exported fields of another package's type.** A struct of another package with a field the function cannot name is refused where the function is used with it: `json.Marshal<Config>, json.writeValue<Config>: field port of Config is not exported; export it, or list Reflect on Config`.
- **Every field and variant of a type that lists `Reflect`.** `struct Config impl Reflect { port int }` is its package saying that any reflecting function may read and build it. A type that does not list it keeps what it keeps. A package opens only what it declares: `type Mine strings.Builder impl Reflect` opens none of `strings.Builder`'s fields, `count<Mine>: field buf of Mine is not exported by strings, which declares it; a type declared over its struct opens none of its fields`.
- **Nothing of another package's `Opaque` struct,** even one with no fields, since the loop may build a value: `account.Administrator is Opaque, so only package account builds one or reads its fields; use what package account exports for it`. No type implements both `Opaque` and `Reflect`.
- **A variant's fields where the variant is,** by their place, as a pattern does.
- **A blank field of any type,** `_ u16`. No code names or sets it, so it holds its zero value, and nothing a function could learn from it. It is the padding of a layout, which `encoding/binary` writes as zeros.
- **No field that holds a borrow.** Such a field is refused, with the field named, as any type argument that holds a borrow is.

Types that grow without end are refused too: a function that, through its arms, calls itself with a larger type each time, `f<int>`, `f<[]int>`, `f<[][]int>`.

A recursive type is not one of them. `write<Value>` asks for `write<[]Value>`, which asks for `write<Value>` again, already written.

A chain of more than 256 calls of generic functions, each with types not asked about before, is refused at the call it began from. The message names the chain's first and last calls. The checker follows no deeper, and every instance compiled must have been asked about.
