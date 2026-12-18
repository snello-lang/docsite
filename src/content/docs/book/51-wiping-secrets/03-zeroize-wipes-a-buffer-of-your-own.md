---
title: "51.3. Zeroize wipes a buffer of your own"
description: "secret.Zeroize writes zeros over a buffer for certain, where a loop of your own would be left out by the optimizer."
---
`Zeroize` wipes a buffer of your own:

```snello
# package main
#
# import "crypto/secret"
#
# func main() {
var block = make([]byte, 64)
defer secret.Zeroize(mut block)
# }
```

A loop that writes zeros at the end of a function does nothing in a release build: no one reads the zeros, so the optimizer leaves the loop out. `Zeroize` writes them for certain.

Make a slice for a secret at its full length, `make([]byte, 64)`. One that grows as it is filled leaves its earlier blocks behind, with the secret in them, and nothing can wipe those.
