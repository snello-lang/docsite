---
title: "27.8. A value only your package makes"
description: "How to write a type whose value proves that a check was made, with the trait Opaque, so that the compiler refuses code that skips the check."
---
Some functions are safe to call only after a check: a login, a licence, a question to the processor. By the end of this page you can write a type whose value proves the check was made. A function takes the value, and code that skips the check does not compile.

## The value is the proof

A struct that implements the predeclared trait `Opaque` can be made only by its own package. Here `Login` is the one function of package `account` that gives an `Administrator`:

```snello ignore title="account/account.snello"
package account

const password = "correct horse"

// An Administrator proves that Login accepted a password.
struct Administrator impl Opaque { name string }

// Login returns an Administrator when the password given is right.
func Login(name string, given ref string) Administrator? {
	if given != password {
		return None
	}

	return Some(Administrator{name: name})
}

// Name lends the administrator's name.
func (a ref Administrator) Name() ref string { return ref a.name }
```

Another package takes an `Administrator` where the check matters. `deleteAccount` needs no check of its own, since nothing reaches it without a login:

```snello ignore title="main.snello"
package main

import (
	"fmt"

	"account"
)

func deleteAccount(by ref account.Administrator, name ref string) {
	fmt.Println(by.Name(), "deleted", name)
}

func main() {
	match account.Login("ada", "correct horse") {
		Some(administrator) => deleteAccount(ref administrator, "bob"),
		None => fmt.Println("refused"),
	}
}
```

```text
ada deleted bob
```

## What the compiler refuses

In package `main`, each way around `Login` is an error. Write `deleteAccount(ref account.Administrator{}, "bob")` as the first line of `main`, and the message names the function to call:

```text
main.snello:14:41: cannot build account.Administrator with a literal

  why: it is Opaque, so only package account makes one

  use account.Login
```

- **A literal,** `account.Administrator{}`, is refused outside the package.
- **An empty value** is refused everywhere, in package `account` too: `var a Administrator`, `make` with a length, and a read of a key a map does not hold. The type has no [zero value](/book/18-no-empty-values/02-which-types-have-a-zero-value/).
- **A conversion** to or from another type is refused, and so is a view: a borrowed `Administrator` is not read as a struct of your own with the same fields.
- **Reflection** in another package neither builds one nor reads its fields, so `json.Unmarshal` cannot make one from a file.

The standard library's own `Opaque` types behave the same way:

```snello compile_fail
package main

import "simd"

func main() {
	aes := simd.AES{} // ERROR "cannot build simd.AES with a literal: it is Opaque, so only package simd makes one; use simd.AES.Detect"
	_ = aes
}
```

A program that was given a value does with it what it does with any other: lends it, moves it, keeps it in a struct, and copies it when the type is `Copy`.

## The rules for implementing it

- **Only a struct implements `Opaque`.** Hold an enum or a number in a field of one.
- **The struct exports no field.** Another package could change an exported field after the check. Export a method that reads it, as `Name` does.
- **It does not implement `Reflect`,** which lets every package build the type.
- **Make the value in one function,** the one that makes the check, and return an option or a result, so that a check that fails gives no value. Code inside your package can still write the literal, so keep the package small enough to see that only one function does.

`Opaque` costs nothing when the program runs.

## When to use it

| Your case | Write |
|---|---|
| Having the value means something was checked: a login, a processor's instructions, a valid address | a struct that implements `Opaque` |
| An empty value would be wrong, as a counter with no pieces is | a struct that implements `Opaque` |
| An empty value is a good start, as an empty `strings.Builder` is | an ordinary struct with unexported fields |
| Only your own package uses the type | an ordinary unexported struct, unless an empty value would be wrong |

The standard library uses it for the processor's instructions in package `simd`. A `simd.AES` comes from `simd.AES.Detect()` alone, so a function that takes one never runs those instructions on a processor without them. `sync.Sharded` implements it because an empty one would have no piece to lend.
