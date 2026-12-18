---
title: "50. Secrets in constant time: crypto/subtle"
description: "A program that checks a secret can give it away by how long it takes."
---
A program that checks a secret can give it away by how long it takes. Compare two passwords with `==` and the comparison stops at the first byte that differs, so a guess with a right first byte takes a little longer than one with a wrong one, and an attacker who can time many guesses finds the secret a byte at a time. The same holds for memory: a program that looks in one of two places by a secret bit leaves a trace of which in the processor's cache.

`crypto/subtle` compares and picks in constant time: it takes the same time and touches the same memory whatever the secret is.

```snello ignore
import "crypto/subtle"

if subtle.EqualBytes(ref given, ref expected).Declassify() {
	fmt.Println("welcome")
}
```

Most programs need that one line, for a token, a key or a signature that comes from outside. The rest of the package is for writing cryptography, and a program that only uses cryptography takes it from a library.
