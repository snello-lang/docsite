---
title: "5.7. Dropping"
description: "When a value is freed, how to drop it early, how Drop runs code as a value goes, and the order of drops and deferred calls on return and panic."
---
When an owner goes out of scope, its value is freed, and so is everything the value owns, recursively. A tree of `*Node?` links is freed by dropping its root.

## Dropping a value early

To drop a value before its scope ends, discard it: `_ = conn` moves `conn` into the blank and drops it there. A later use of `conn` is then a use of a moved value, and the end of the scope drops nothing.

A declaration's blank is the same: `var _ = conn` and `_, n := pair()` bind nothing, and drop the blank's value once the statement's values are made. So a value that is to live to the end of its scope is given a name.

A value made there whose `Drop` ends what it borrows, such as a lock's guard, would end as it begins. So `var _ = m.Lock()` and `_ = m.Lock()` are refused: `the blank name would drop this sync.Guard<int> at once, and its Drop ends what it borrows`. A guard is kept by a name, `g := m.Lock()`, and ended early by dropping that variable, `_ = g`.

## Drop

A struct that must do something when it is freed, such as close a file or remove a directory, implements `Drop`:

```snello ignore
struct TempDir impl Drop { path string }

func (t mut TempDir) Drop() { os.RemoveAll(ref t.path) }

func main() {
	tmp := NewTempDir().Expect("tempdir")
	defer fmt.Println("done")
	...
	// the deferred print runs, then tmp is dropped here: directory removed

}
```

A program never calls a `Drop` itself, `conn.Drop()`, nor takes it as a value or defers it. The language runs it once, when the value goes. A second run would close a closed file or free freed memory, so the compiler refuses the call, and names `_ = conn` as the way.

A type with a `Drop` is a struct or an enum, or a type declared over one, whether it lists `Drop` itself or a trait that requires it. Whether a value of it is live, built and not yet moved away, is kept in a flag beside its fields, so that its `Drop` runs once.

A type declared over a number, a string or a slice has no fields to keep the flag beside. So `type Handle int impl Drop` is refused: `Handle cannot implement Drop: it is declared over int, and only a struct or an enum has a Drop; hold the int in a field, struct Handle { v int }`. A handle is a struct of one field, `struct Handle impl Drop { fd int }`, and costs nothing more than the `int` and its flag.

## When Drop runs

`Drop` runs:

- at the end of the scope;
- on an early `return`;
- when a panic ends the program.

On a panic, the message is printed, with the trace of the functions the panic was in under it, as [What a panic prints](/book/17-errors/06-what-a-panic-prints/) shows. Then the deferred calls are run, and every value still owned is dropped, last first. So the temporary directory above is removed even when something between its creation and the end of `main` panics.

## Drops and deferred calls

`defer` is still there, for cleanup that belongs to no value. The two compose in one order on every exit, a return or a panic: whatever was registered last runs first. A deferred call is registered where its `defer` ran, and a value where it was made.

So a deferred call runs:

- before the drop of every value declared before it, which is everything it may be looking at;
- after the drop of a value declared after it, which it cannot name.

```snello ignore
package main

import (
	"fmt"
)

struct Res impl Drop { name string }

func (r mut Res) Drop() { fmt.Println("drop", r.name) }

func work() {
	a := Res{name: "a"}
	defer fmt.Println("deferred")
	b := Res{name: "b"}
	var missing int? = None
	_ = missing.Expect("stop")
}

func main() { work() }

// panic: stop
//	work at res.snello:16
//	main at res.snello:19
// drop b
// deferred
// drop a
```

- A return from `work`, in place of the panic, prints the same three lines, without the panic's.
- A `defer` the function never reached, inside an `if` not taken, does not run.
- A deferred call that panics on a return runs once. Its panic runs the deferred calls and drops still pending, as Go runs the rest of a function's deferred calls.
- A deferred call that panics while a panic is unwinding ends the program with both messages, as a `Drop` that panics does. Snello has no `recover`, so nothing could stop either panic.

## The order of drops

Variables are dropped last declared first, so a value is dropped before anything declared ahead of it. A type with a `Drop` that holds a borrow may read what it borrows in its `Drop`, so what it borrows must outlive it, as [Drop](/book/06-borrows/05-how-long-a-borrow-lives/#drop) in the borrows chapter explains.

A value moved out of a variable is not dropped twice: the move leaves the variable empty, and dropping an empty variable does nothing. That is what makes a move inside an `if` safe without any bookkeeping on your part, and it is why `take` leaves the zero value behind.

A value that no variable holds, such as a string built for a `Println`, is dropped when its statement ends.

## A method that takes its receiver

A method with a plain value receiver takes its receiver, and may drop it. That is how `Close` works on a file.

A file closes itself when dropped. `f.Close()` is for when the error matters, since it returns the error that `Drop` cannot. Afterwards `f` is gone, so a closed file cannot be written to, and cannot be closed twice:

```snello compile_fail
# package main
#
# import (
# 	"io"
# 	"os"
# )
#
# func write() Result<(), io.Error> {
# 	f := os.Create("out.txt")?
f.Close()?
f.WriteString("late")?                // ERROR "f is used after it was moved"
# 	return Ok(())
# }
#
# func main() {
# 	write()
# }
```
