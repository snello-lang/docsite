---
title: "6.12. Maps of borrows"
description: "A map may hold borrows as keys, as values or both: what it borrows, which operations keep a key, and how to read and range over it."
---
A map may hold borrows too, as keys, as values or both. Counting the words of a text copies none of them. An index over a slice of users holds the users, not copies of them:

```snello title="index.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# struct User {
# 	name string
# 	city string
# }
#
func count(text ref string) map[ref string]int {
	counts := map[ref string]int{}
	for _, word := range text.Split(" ") {
		counts[word] += 1
	}

	return counts
}

# func main() {
# 	text := "to be or not to be".Clone()
# 	fmt.Println(count(ref text).Get("be"))
# 	users := []User{User{name: "Ada".Clone(), city: "London".Clone()}, User{name: "Bob".Clone(), city: "Rome".Clone()}}
byName := map[string]ref User{}
for _, user := range ref users {
	byName[user.name.Clone()] = user
}

if user := byName.Get("Bob") {
	fmt.Println(user.city)
}
# }
```

It is the slice's sentence again: **a map of borrows borrows every owner its keys and its values borrow**, each until the map is last used. Nothing says so in the source.

```snello compile_fail title="dropped.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# func main() {
counts := map[ref string]int{}
{
	word := "gone".Clone()
	counts[ref word] = 1              // ERROR "word is dropped before counts, which borrows it"
}
fmt.Println(counts)
# }
```

What follows for a map:

- **Making an entry keeps its key.** `m[k] = v`, `m[k] += v`, `m[k].Push(x)`, `mut m[k]`, `Insert`, `GetOrInsert` and a literal all do.
- **Looking one up does not.** `Get`, `Contains`, `Remove` and a read of `m[k]` take a key that may go right after. So `counts.Get(ref typed)` asks with a word that lives no longer than the question.
- **A key is a `ref`, never a `mut`.** It compares and hashes as what it borrows, and nothing can change that while the map is used, which is what a hash table needs of its keys. A `(ref string, int)`, and a struct with `ref` fields that lists `Eq` and `Hash`, are keys too. A `set.Set<ref string>` is a set of borrows.
- **What you read out borrows the owner, not the map**, as a slice's element does: the map may be changed while `user` above is used.
- **The loop lends it.** `for name, user := range byName` consumes nothing: `user` is the borrow the map holds, and `name`, which the map owns, comes as a `ref string`.
- **A borrow has no zero value**, so a value that is one is read with `Get`, not `byName[name]`: `cannot read byName[name]`, and `why: ref User has no zero value for a key the map does not hold`.
- **`Retain`'s predicate takes the borrow itself**, `byName.Retain(func(name ref string, user ref User) bool { return user.city == "Rome" })`.

Own the keys instead, `map[string]int`, when the map outlives the text.
