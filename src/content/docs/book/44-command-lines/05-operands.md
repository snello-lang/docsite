---
title: "44.5. Operands"
description: "A field marked @cli.Positional is an operand: operands fill fields in order, a slice takes every one left, and the help names each."
---
A field marked `@cli.Positional` is an operand.

- Operands are filled in the order their fields are declared.
- A slice takes every operand left, so it comes last.
- An operand more than the fields take is an error: `unexpected argument "extra"`.

The help writes a required operand as `<ROOT>`, and one that may be left out as `[ROOT]`, with `...` after a slice.
