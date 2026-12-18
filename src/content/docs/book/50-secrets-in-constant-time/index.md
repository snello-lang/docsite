---
title: "50. Secrets in constant time: crypto/subtle"
description: "crypto/subtle compares and picks secrets in constant time, so that how long a program takes and what memory it touches tell nothing of them."
---
A program that checks a secret can give it away by how long it takes:

- **Time.** Compare two passwords with `==`, and the comparison stops at the first byte that differs. A guess with a right first byte takes a little longer than one with a wrong one. An attacker who can time many guesses finds the secret a byte at a time.
- **Memory.** A program that looks in one of two places by a secret bit leaves a trace of which in the processor's cache.

`crypto/subtle` compares and picks in constant time: it takes the same time and touches the same memory whatever the secret is.

```snello
# package main
#
import "crypto/subtle"
# import "fmt"

# func main() {
# 	given := []byte("s3cret-token")
# 	expected := []byte("s3cret-token")
if subtle.EqualBytes(ref given, ref expected).Declassify() {
	fmt.Println("welcome")
}
# }
```

Most programs need only that line, for a token, a key or a signature that comes from outside. The rest of the package is for writing cryptography; a program that only uses cryptography takes it from a library.

This chapter shows the secret yes or no the package works with, how to act on one without a branch, why a mask of your own is not enough, and what to do when the processor itself is uneven.

The reasoning behind the package is in the design note [Constant time: crypto/subtle](https://github.com/snello-lang/snello/blob/main/_docs/design/22-crypto-subtle.md).
