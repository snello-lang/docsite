---
title: "2.4. Reading an error"
description: "How to read the compiler's error messages: the marks under the code, and the why, fix and write lines that tell you what to do."
---
The compiler shows a program it refuses with what to do about it. This program gives a list away and then reads it:

```snello compile_fail
package main

import "fmt"

func count(words []string) int { return len(words) }

func main() {
	words := []string{"a", "b"}
	fmt.Println(count(words))
	fmt.Println(words[0])
}
```

```text
main.snello:10:14: words is used after it was moved into count

   5 | func count(words []string) int { return len(words) }
     |            -------------- count asks for the []string itself, not a borrow
     ...
   9 |     fmt.Println(count(words))
     |                       ----- moved here, since a []string is not copied
  10 |     fmt.Println(words[0])
     |                 ^^^^^ used here

  fix: let count borrow words, which it only reads
    5 | func count(words ref []string) int { return len(words) }
      |                  ++++

  or:  give count a copy
    9 | fmt.Println(count(words.Clone()))
      |                        ++++++++
```

## The parts of a message

- **The first line** says where the error is and what is wrong, in the names of your program.
- **`^^^` is under the error, and `---` under the places that explain it.** Here they are the call that took the list and the parameter that asked for it.
- **`why:`** gives the rule of the language, when no place in the program shows it.
- **`fix:`** shows the lines corrected, with what is new marked `+++`. The compiler checked the program with the fix before it showed it, so it works.
- **`or:`** is another fix, for another intention.
- **`write:`** shows what to write where a part is yours to choose, marked `...`: the value of a missing `match` arm, or the arguments a call lacks.

The compiler checks a fix by checking the program again. So a program with errors takes longer to check than one with none: most often a fraction of a second. Only the first eight errors are given their fixes.

## Words from other languages

The compiler recognizes words of other languages:

- `while x > 0 {` is answered with `there is no while: every loop is a for`.
- A name from a package that is not imported, `strings.ToUpper("a")`, is answered with the import.

In an editor, you apply a fix with a click, as [The language server](/book/40-the-language-server/) shows.
