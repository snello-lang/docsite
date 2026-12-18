---
title: "46.3. Hashing"
description: "Under one seed, equal input always hashes equal; under two seeds the hashes of the same input are unrelated."
---
| Function | What it returns |
|---|---|
| `Bytes(seed, b)` | the hash of the bytes `b` |
| `String(seed, s)` | the hash of the string `s`, which is `Bytes` of its bytes |
| `Of(seed, v)` | the hash of any value whose type implements `Hash` (chapter 11), a struct of the program's among them |

```snello ignore
slot := int(maphash.String(seed, ref name) & mask)

struct point impl Hash {
	x int
	y int
}

cell := maphash.Of(seed, ref point{x: 3, y: 4})
```

Under one seed, equal input always hashes equal; under two seeds the hashes of the same input are unrelated. `Of` keys the hash a type's `Hash` gives and cannot repair it: a `Hash` written as `x*31 + y` gives `{0, 31}` and `{1, 0}` one hash under every seed. Listing `Hash` and writing no method, as `point` does, has the compiler derive it from the fields, each field's hash mixed in under the program's own seed (chapter 11), which is what a type whose keys a stranger chooses needs. None of the functions allocates or panics, and each is as fast as a map's own hashing, a few nanoseconds for a short key.
