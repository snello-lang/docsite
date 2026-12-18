---
title: "23.3. Left out, the default"
description: "Which value a field left out of a struct literal takes, how a positional literal may stop early, and the rules for another package's struct."
---
A keyed literal may leave out any field that declares a default. Each field it leaves out takes, in order of preference:

1. its default;
2. its zero value, when the field declares no default;
3. nothing: the literal is refused when the field's type has no zero value, as [Which types have a zero value](/book/18-no-empty-values/02-which-types-have-a-zero-value/) shows.

A positional literal may stop before the last fields, when every field it leaves out declares a default:

```snello
# package main
#
struct Size {
	w int
	h int = 1
}

# func main() {
Size{3}         // w 3, h 1
Size{3, 4}      // w 3, h 4
Size{}          // w 0, h 1
# }
```

A positional literal that leaves out a field without a default is refused: `a positional struct literal gives every field but the last ones that declare a default: Mid has 3 fields, not 1`.

A keyed literal names each field once: `duplicate field w in a Size literal`.

A literal of another package's struct may leave out a field that is not exported, when that field declares a default. It may also leave out one with no default, when the struct would have a zero value but for its defaults: the package chose those values, as it chose the defaults. So `os.OpenOptions{Write: true}` builds anywhere.
