---
title: "25.8. Memory safe, no collector"
description: "Why attributes are memory safe without a collector: an attribute is a constant, written into the code, with nothing allocated or freed."
---
An attribute is a constant of the types a constant may have: numbers, strings, bools and structs of them.

The compiler holds it in a table by the declaration it is written on, so two packages' declarations never share one. It writes the attribute into the code as any constant is written. So nothing of it is allocated, kept or freed when the program runs, and there is nothing a borrow could reach.
