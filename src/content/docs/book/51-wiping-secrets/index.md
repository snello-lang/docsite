---
title: "51. Wiping secrets from memory: crypto/secret"
description: "crypto/secret wipes a key from memory as soon as the program is done with it, so a core dump, swap or a memory flaw does not find it."
---
A key a program has finished with does not go away. Its bytes stay in memory until something else is written there, for seconds or for days. A core dump, a page written to swap, or a flaw that reads memory finds them. `crypto/secret` wipes a secret as soon as the program is done with it.

```snello
# package main
#
import (
	"crypto/rand"
	"crypto/secret"
)
# import "io"
#
# func sign(key ref [32]u8, message ref []byte) []byte {
# 	out := make([]byte, 0, len(message))
# 	for i := 0; i < len(message); i++ {
# 		out.Push(message[i] ^ key[i%32])
# 	}
# 	return out
# }
#
# func run() Result<(), io.Error> {
# 	message := []byte("a message to sign")

var key = secret.New<u8, 32>()
rand.Read(mut key.ExposeMut()[:])?

signature := secret.Do(func() []byte {
	return sign(key.Expose(), ref message)
})
// key is wiped where it goes out of scope
# 	_ = signature
# 	return Ok(())
# }
#
# func main() {
# 	run().Expect("sign")
# }
```

This chapter shows how a `Box` holds a key, how `Do` erases what work on a key leaves behind, how `Zeroize` wipes a buffer of your own, and what the package cannot wipe. Keeping a secret out of a program's timing is the other half, in [Secrets in constant time](/book/50-secrets-in-constant-time/).

The reasoning behind the package is in the design note [Secrets wiped from memory: crypto/secret](https://github.com/snello-lang/snello/blob/main/_docs/design/23-crypto-secret.md).
