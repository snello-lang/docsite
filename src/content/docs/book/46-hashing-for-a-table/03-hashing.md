---
title: "46.3. Hashing"
description: "maphash.Bytes, String and Of hash bytes, a string or any Hash value under a seed: equal input hashes equal under one seed."
---
Three functions hash under a seed:

| Function | What it returns |
|---|---|
| `Bytes(seed, b)` | the hash of the bytes `b` |
| `String(seed, s)` | the hash of the string `s`, which is `Bytes` of its bytes |
| `Of(seed, v)` | the hash of any value whose type implements `Hash`, a struct of the program's among them (see [The standard traits](/book/11-traits/11-the-standard-traits/)) |

```snello
# package main
#
# import "hash/maphash"
#
# func main() {
# 	seed := maphash.MakeSeed()
# 	name := "ada"
# 	mask := u64(1023)
slot := int(maphash.String(seed, ref name) & mask)
# 	_ = slot
# 	cellOf(seed)
# }

struct point impl Hash {
	x int
	y int
}

# func cellOf(seed maphash.Seed) {
cell := maphash.Of(seed, ref point{x: 3, y: 4})
# 	_ = cell
# }
```

Under one seed, equal input always hashes equal. Under two seeds, the hashes of the same input are unrelated.

`Of` keys the hash a type's `Hash` gives, and cannot repair it. A `Hash` written as `x*31 + y` gives `{0, 31}` and `{1, 0}` one hash under every seed.

Listing `Hash` and writing no method, as `point` does, has the compiler derive it from the fields (see [The standard traits](/book/11-traits/11-the-standard-traits/)). Each field's hash is mixed in under the program's own seed. That is what a type whose keys a stranger chooses needs.

None of the functions allocates or panics, and each is as fast as a map's own hashing.
