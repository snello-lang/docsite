---
title: "6.9. keep: a borrow used after the call"
description: "keep before a parameter says that what is lent there may still be used after the call returns."
---
**`keep` before a parameter says that what is lent there may still be used after the call returns.** With it, a function may return what it was lent, or store it in another argument or in its receiver:

```snello title="keep.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# struct Lexer {
# 	src ref string
# }
#
func longest(keep a, b ref string) ref string {
	return if len(a) > len(b) { a } else { b }
}

func add(words mut []ref string, keep name ref string) {
	words.Push(name)
}

func (l mut Lexer) Reset(keep text ref string) {
	l.src = text
}
#
# func main() {
# 	first := "Ada".Clone()
# 	second := "Grace".Clone()
# 	fmt.Println(longest(ref first, ref second))
# 	words := []ref string{}
# 	add(mut words, ref first)
# 	fmt.Println(len(words))
# 	l := Lexer{src: ref first}
# 	l.Reset(ref second)
# 	fmt.Println(l.src)
# }
```

Most functions need no `keep`. Write the function without it; where it is needed, the compiler refuses the line that needs it and says what to write.

| The function | `keep`? |
|---|---|
| reads or changes what it is given, and gives back a number, an owned value, or nothing | no |
| returns a borrow of its receiver, or of its only borrowed parameter | no |
| stores a clone, `words.Push(name.Clone())` | no |
| stores what it was lent in another argument, or in its receiver | yes, on what is stored |
| returns a borrow that may come from one of several arguments | yes, on each it may come from |

A caller writes nothing. It is held to what the signature says: what it lent stays in place while the result, or the argument that may hold it, is still used.

```snello compile_fail title="held.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# func add(words mut []ref string, keep name ref string) {
# 	words.Push(name)
# }
#
# func main() {
words := []ref string{}
name := "Ada".Clone()
add(mut words, ref name)
name = "Bob".Clone()                  // ERROR "name cannot change while words borrows it"
fmt.Println(len(words))
# }
```

**`keep` makes nothing live longer.** It copies nothing and costs nothing when the program runs. It lets the compiler check that the value is still there.

- **Mark only what is kept.** `func find(keep words mut []string, word ref string) ref string` returns a borrow of `words`, so `word` may go as soon as the call returns.
- **A receiver may be marked too.** A method that takes a small value that holds a borrow gives it back with `func (keep v View) Text() ref string`.
- **Names that share a type share the mark**: `keep a, b ref string` marks both.
- **A trait says it for its types.** A method may keep less than its trait's does, never more, since a call through the trait goes by the trait. A function that keeps an argument is given only where the function type says `keep` too, `func(mut []ref string, keep ref string)`.
- **A shared type parameter already says it.** `func put<T>(xs mut []T, x T)` needs no `keep`: both sides are `T`, so `xs` may hold `x`. So `longest` above may be given to `Reduce`, which takes a `func(T, T) T`.
- **It is for borrows.** On an `int` or an owned `string`, or where the function has nowhere to keep it, it is refused.
- **Where two arguments could hold it**, the caller counts it held by both.
