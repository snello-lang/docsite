---
title: "27.9. A value that is never copied"
description: "How to stop the values of a type from being copied, with the trait NoCopy, so that the compiler refuses a value used after it was given away."
---
Some values are wrong to have twice: a ticket good for one entry, a player's turn, a count that several tasks change. By the end of this page you can write a type whose values are never copied, and you know when a type needs it.

## Why a ticket can be used twice

A struct made only of numbers is [copied, not moved](/book/05-ownership/03-copy-types/). That is right for a point or a size. It is wrong for a ticket, and nothing warns you:

```snello
# package main
#
# import "fmt"
#
struct Ticket { number int }

func admit(ticket Ticket) { fmt.Println("admitted", ticket.number) }
#
# func main() {

ticket := Ticket{number: 7}
admit(ticket)                 // a copy goes in
admit(ticket)                 // and another
# }
```

```text
admitted 7
admitted 7
```

## Say that it is never copied

List the predeclared trait `NoCopy` after `impl`. It has no method to write. A `Ticket` now moves, as a string does, so the second use is refused:

```snello compile_fail
# package main
#
# import "fmt"
#
struct Ticket impl NoCopy { number int }

func admit(ticket Ticket) { fmt.Println("admitted", ticket.number) }
#
# func main() {

ticket := Ticket{number: 7}
admit(ticket)
admit(ticket)                 // ERROR "ticket is used after it was moved into admit"
# }
```

A function that only looks at the ticket borrows it, as with any value that moves. Lend it as often as you like:

```snello
# package main
#
# import "fmt"
#
# struct Ticket impl NoCopy { number int }
#
func show(ticket ref Ticket) { fmt.Println("ticket", ticket.number) }
#
# func admit(ticket Ticket) { fmt.Println("admitted", ticket.number) }
#
# func main() {
# 	ticket := Ticket{number: 7}

show(ref ticket)
show(ref ticket)
admit(ticket)                 // the ticket is given away here
# }
```

```text
ticket 7
ticket 7
admitted 7
```

## The rules

- **A struct, an enum and a new type over another type** can list it: `enum Turn impl NoCopy { White; Black }`, `type TicketID int impl NoCopy`.
- **What holds one moves too:** a struct with a `Ticket` in a field, and an array, a tuple or an option of one.
- **`Copy` and `NoCopy` exclude each other.** A type that lists both is refused: `Ticket does not implement Copy: it implements NoCopy`. So is a `Ticket` given to a function that asks for `T: Copy`.
- **`Clone` is still yours to give.** A type that lists `NoCopy` and `Clone` is copied only where the program writes `.Clone()`. Leave `Clone` out when a second value would be wrong.
- **Nothing else changes.** The type has the `==`, the [zero value](/book/18-no-empty-values/02-which-types-have-a-zero-value/) and the right to [go to another task](/book/10-concurrency/02-send-what-may-cross/) that it would have without `NoCopy`.

`NoCopy` costs nothing when the program runs.

## A value nobody can make again

`NoCopy` stops a copy. It does not stop someone from writing `Ticket{number: 7}` a second time. When that would be wrong too, list `Opaque` beside it, so that [only your package makes one](/book/27-writing-snello/08-a-value-only-your-package-makes/):

```snello ignore title="office/office.snello"
package office

// A Ticket is good for one entry. Only Sell makes one.
struct Ticket impl NoCopy, Opaque { number int }

// Sell returns the ticket with the number given.
func Sell(number int) Ticket { return Ticket{number: number} }
```

Another package can now neither copy a `Ticket` nor make one. It uses the ticket it was sold once, and the compiler checks it.

## When to use it

| Your type | Write |
|---|---|
| Holds a string, a slice, a pointer or a channel | nothing: it moves already |
| Has a `Drop` | nothing: it moves already |
| Is made of numbers, and a second one is harmless: a point, a color, a date | nothing: it is copied |
| Is made of numbers, and a second one is a mistake: a ticket, a turn, a counter | `impl NoCopy` |

Most programs never need it. In the standard library, `sync.Atomic` lists it: two copies of an atomic would each hold a count of their own, and the tasks that share it would stop agreeing.
