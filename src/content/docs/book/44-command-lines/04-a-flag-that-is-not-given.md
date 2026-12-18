---
title: "44.4. A flag that is not given"
description: "A flag not given is a field left out of a struct literal: it takes its default, and without one its type's zero value, 0, \"\", false, None, an empty slice,…"
---
A flag not given is a field left out of a struct literal: it takes its default, and without one its type's zero value, `0`, `""`, `false`, `None`, an empty slice, or an enum's first variant, which is why `Log` above is `Text` unless `--log` says otherwise. `@cli.Required` says the command line must give it: `missing flag --output`, or `missing argument <ROOT>` for an operand. A field whose type has no zero value and that declares no default, a `cli.Value` type among them, is required by the same rule a literal follows, and the help marks it so. A field cannot be both required and defaulted, since the default would never be taken.
