---
title: "24.1. Why it is there"
description: "A program has code that does the same thing to every type, field by field: write it as JSON, read it back, print it for debugging, compare two values in a…"
---
A program has code that does the same thing to every type, field by field: write it as JSON, read it back, print it for debugging, compare two values in a failed test and say which field differs, fill a struct of settings from the command line or a configuration file. Without reflection, that code is written again for every type, by hand or by a generator, and drifts from the type when a field is added. Reflection writes it once.

Go does it when the program runs: `reflect` reads a description of the type, kept in the binary, and `encoding/json` walks it for every value it encodes. That costs on every call, and its mistakes come when the program runs:

- **A type the code cannot handle is found at run time.** Go's `json.Marshal` of a struct with a channel field returns an error when it runs. In Snello, `json.Marshal` of such a type is refused when the program is compiled: `json.Marshal<Server>, json.writeValue<Server>, json.writeValue<chan int>: no arm of the match on T takes chan int`.
- **A field a package keeps to itself is read anyway, or skipped in silence.** Go's `encoding/json` skips unexported fields, so a struct of lowercase fields encodes as `{}`, and `reflect` with `unsafe` reads them all. Snello refuses at compile time, naming the field, unless the type lists `Reflect`: nothing is skipped in silence, and nothing a package hides is read without its say.
- **A value is forged from its fields.** Code that builds any type from parts can build one its package never meant to exist: a reference count of its choosing, a file over any descriptor. Snello builds a value from its fields only where a literal of it could be written, so an `rc.Rc`, an `os.File` or a lock cannot be made this way.
- **No cost on every call.** What runs is the code written per type: each field's name a constant, each call direct and open to inlining, with no description walked and nothing looked up.
