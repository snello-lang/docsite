---
title: "44.4. A flag that is not given"
description: "A flag not given takes its field's default, or its type's zero value; @cli.Required makes the command line give it."
---
A flag not given is a field left out of a struct literal. It takes its default, and without one its type's zero value:

- `0`, `""`, `false` or `None`;
- an empty slice;
- an enum's first variant, which is why `Log` in [A first program](/book/44-command-lines/01-a-first-program/) is `Text` unless `--log` says otherwise.

`@cli.Required` says the command line must give it. Leaving it out is an error: `missing flag --output`, or `missing argument <ROOT>` for an operand.

A field whose type has no zero value, and that declares no default, is required by the same rule a literal follows, and the help marks it so. A `cli.Value` type is among them.

A field cannot be both required and defaulted, since the default would never be taken.
