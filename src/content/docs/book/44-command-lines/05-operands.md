---
title: "44.5. Operands"
description: "A field marked @cli.Positional is an operand."
---
A field marked `@cli.Positional` is an operand. Operands are filled in the order their fields are declared; a slice takes every operand left, so it comes last; an operand more than the fields take is `unexpected argument "extra"`. The help writes a required operand as `<ROOT>` and one that may be left out as `[ROOT]`, with `...` after a slice.
