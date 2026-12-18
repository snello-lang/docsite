---
title: "5.2. Moving"
description: "How a value moves to a new owner when you assign it, pass it, return it or store it, and how a conversion moves or lends it."
---
Assigning a value gives it a new owner. The old name no longer owns anything and cannot be used:

```snello compile_fail
# package main
#
# import "fmt"
#
# func main() {
s := "hello"
t := s
fmt.Println(s)                        // ERROR "s is used after it was moved"
# }
```

The same happens whenever a value goes somewhere that keeps it:

- passed to a parameter declared by value;
- returned;
- stored in a field or a slice;
- sent on a channel;
- captured by a task;
- converted between a declared type and its underlying type: `string(name)`, for `type Name string`, gives the value itself under the other name.

Each of these is a **move**. Nothing is copied: the value now lives under its new owner, and the old name is dead.

The compiler reports the use and the move together. The message is the same whatever moved the value, including a closure that consumes the variable, and a method that consumes its receiver, such as `f.Close()`. Such a method cannot be called on a borrow of a value that moves, since the borrower has no value to give: `f is borrowed, so it cannot be given away`.

## Converting a borrow

A conversion of a borrow takes nothing. It is a view: a borrow of the same kind, under the other name. `string(n[1:])` is a `ref string`, for `n` a `Name`.

- Anyone may read a declared type as its underlying one: `string(ref n)`.
- Seeing a borrowed value as a declared type, `Name(ref s)`, or a `mut` view of one as another, `[]int(mut ids)`, is for the package that declares the type. So code outside that package never changes, through another type, a value of the type it was only lent.
- A value you own converts as it always did: `lib.Name(s.Clone())`.
- `[]byte(s)` and `string(b)` are the exception: they copy, so they read a borrow as well.

## Values flow forward

Most code never notices moves. A value usually flows forward: built here, handed to the function that needs it, kept there.

The state machine of [Match](/book/04-structs-enums-match/04-match/) is the clearest case. `step` takes the old state and the event by value, and builds the new state from their parts. The session inside moves from `Open` to `Draining` with nothing copied:

```snello
# package main
#
# struct Session {
# 	id string
# }
#
# enum State {
# 	Closed
# 	Open(session Session)
# 	Draining(session Session, ticks int)
# }
#
# enum Event {
# 	Shutdown
# 	Timeout
# }
#
func step(s State, ev Event) State {
	return match (s, ev) {
		(Open(sess), Shutdown)  => Draining(sess, 5),
		(Draining(_, _), Timeout) => Closed,       // session dropped here
		(s, _)                  => s,              // ignored event: state moves straight back out
	}
}
#
# func main() {
# 	s := Open(Session{id: "s1"})
# 	s = step(s, Shutdown)
# 	s = step(s, Timeout)
# }
```

When you do want both names, say so: `t := s.Clone()` copies the string, and both are owned. There is no hidden copy anywhere: `Clone` is the only way to get one.
