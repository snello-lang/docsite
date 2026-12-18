---
title: "4. Structs, enums and match"
description: "Building types out of others: structs, enums, new types over another type, and match, which takes an enum apart and checks every variant is covered."
---
Snello has two ways to build a type out of others:

- A struct holds all of its fields at once.
- An enum holds exactly one of its variants at a time.

`match` takes an enum apart, and the compiler checks that no variant is forgotten.

Both exist only by declaration: a struct has a name, and there is no struct type written inline. A value that carries nothing is `()`, the unit.

This chapter shows how to declare structs and enums and give them methods, how to declare a new type over another with `type`, how to take values apart with `match`, and what each of them costs in memory.
