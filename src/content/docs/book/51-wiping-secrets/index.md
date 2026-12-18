---
title: "51. Wiping secrets from memory: crypto/secret"
description: "A key a program has finished with does not go away."
---
A key a program has finished with does not go away. Its bytes stay in memory until something else is written there, for seconds or for days, and a core dump, a page written to swap, or a flaw that reads memory finds them. `crypto/secret` wipes a secret as soon as the program is done with it.

```snello ignore
import (
	"crypto/rand"
	"crypto/secret"
)

var key = secret.New<u8, 32>()
rand.Read(mut key.ExposeMut()[:])?

signature := secret.Do(func() []byte {
	return sign(key.Expose(), ref message)
})
// key is wiped where it goes out of scope
```

Chapter 50 is about the other half, keeping a secret out of a program's timing.
