---
title: "20.6. crypto/rand: random bytes for secrets"
description: "crypto/rand draws the random bytes of a key, a token or a nonce from the system's own generator, and returns a Result."
---
A key, a token, a password reset link or a nonce must not be guessed by anyone, ever, and `crypto/rand` is where it comes from:

```snello title="secret.snello"
# package main
#
import "crypto/rand"

# struct NoEntries impl Error {}
#
# func noEntries() Error { return NoEntries{} }
#
# func draw(entries []string) Result<(), Error> {
key := make([]byte, 32)
rand.Read(mut key)?          // 32 bytes for a key
session := rand.Uint64()?    // 64 random bits
winner := rand.IntN(len(entries))? ?? return Err(noEntries())
# 	return Ok(())
# }
#
# func main() {
# 	_ = draw([]string{"ada", "bob"})
# }
```

- `Read` fills the slice it is lent.
- `Uint64` gives 64 bits.
- `IntN` gives a number below a bound, every one as likely as another, or `None` for a bound of zero or less.

The bytes come from the system's own generator, the same sources Go's `crypto/rand` reads:

| System | Source |
|---|---|
| Linux | `getrandom`, which needs no system call on Linux 6.11 with glibc 2.41 or later |
| macOS | `arc4random_buf` |
| Windows | `ProcessPrng` |

## A failure is a Result

Each function returns a `Result`. The system's generator cannot fail on any system Snello runs on once the system has started, but a system broken under a program could, and the library panics on nothing. The failure is an `Err` with the system's reason, `read crypto/rand: ...`. Handle it with `?`, so that a function never goes on with a key it never got.

## math/rand or crypto/rand

`math/rand`'s package functions are fast and unpredictable too, and right for a die, a shuffle or a sample. Use `crypto/rand` for anything an attacker would profit from guessing.
