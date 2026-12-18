---
title: "6.5. How long a borrow lives"
description: "A borrow lives while some path through the function still reaches a use of it: across branches, loops, blocks, fields, closures, defer and Drop."
---
A borrow lives while some path the function can take still reaches a use of it. The compiler follows the paths, not the order of the lines. These are the paths it follows:

- the arms of an `if` and a `match`;
- the right side of `&&` and `||`;
- a loop going round;
- a `break`, a `continue`, a `return` and a `?` that returns, each of which drops what its open blocks declare.

Nothing about it is written. This page shows what that means in practice. Every rule here refuses a program that could read freed or changed memory.

## Branches

An access on one arm of an `if` collides only with the borrows live on that arm. So a write in one arm and a read in the other are fine:

```snello title="branches.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# func main() {
# 	s := "a".Clone()
# 	full := len(s) > 0
r := ref s
if full {
	s = "b".Clone()                   // fine: no path reaches the read after the write
} else {
	fmt.Println(*r)
}
# 	fmt.Println(s)
# }
```

## Loops

A loop's next pass reaches what its body read before. So a borrow created before a loop and used anywhere inside it is live for the whole loop: `used in the next pass of the loop at 12:9`.

A `break` leaves the loop for good. A loop that moves the collection it ranges over and then breaks is fine, since no pass comes round to read it.

A range loop's variables belong to each pass. One that is a borrow of an element keeps the collection lent while it is used.

## Blocks

A local dies at the end of the block that declares it:

- the closing brace of a block;
- a loop's body, on every pass;
- an `if` or a `match` arm;
- where a `break` or `continue` leaves it.

A borrow of it may be kept in a variable declared outside the block, but not used after the block ends:

```snello compile_fail title="block.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# func main() {
s := "outer".Clone()
r := ref s
{
	t := "inner".Clone()
	r = ref t                         // ERROR "t is dropped before r, which borrows it"
}
fmt.Println(*r)
# }
```

The message names where `t` is dropped and the use that would read it. Give `r` another borrow before that use, `r = ref s`, and the program is fine.

A value is made before it is stored, so what it reads, it keeps. `r = pick(r)`, `r = r` and `a, b = b, a` leave each place holding what its value held. `r := r` in an inner block holds what the outer `r` holds. None of them hides `t` from the check.

A tuple holds the borrow a part makes. `(mut j, 1)` is a `(mut int, int)`, as a name given `mut j` is a `mut int`. Passed to a call, it lends `j` once, for the call, as a struct's literal does, `Counter{count: mut j}`.

In a loop the same holds pass by pass. A borrow of the body's variable may be used later in the same pass. It may not be read by the next pass before it is given another borrow: `t is dropped before r, which borrows it`, with the read marked `used here in the next pass of the loop`.

### Statements of several values

The values of a statement of several, `var`, `:=` or `=`, are checked as a call's arguments are: left to right, each with what the ones before it lend and move in force.

- `r, x := ref s, take(s)` is refused as `two(ref s, take(s))` is, since `take` would free what `r` borrows.
- `a, c := s, fmt.Sprint(s)` is refused as a use of the moved `s`.
- A place given where a borrow is wanted is lent, as an argument is. `var r, q ref []int = xs, grow(mut xs)` is refused, since `grow` would change `xs` under `r`.
- What the values lend stays lent until the statement ends, past its stores, so a place a value borrows keeps its value. `a, r = next, ref a` is refused, since `r` would borrow the `a` the statement replaces.

### A block's value

A block's value may not borrow what the block declares, since the block's locals are gone by the time the value is taken. `x := if full { t := "inner".Clone(); ref t } else { ref s }` is `t is dropped before its borrow is last used`. So is a literal or a variant that holds such a borrow, `Holder{src: ref t}`.

A value that borrows from outside the block, or an arm's binding that borrows the matched value, is carried out whole. `x := match m.Get(k) { Some(v) => v, None => return }` keeps `m` lent while `x` is used.

## Fields and borrows of borrows

A struct holds what is stored in its fields. `l.text = ref t` makes `l` hold `t`. Then `l` cannot be used after `t`'s block, whichever field is read, until `l.text` is given another borrow.

A store through a `mut` borrow is a store into what it points to:

- With `m := mut l`, `m.text = ref t` makes `l` hold `t`.
- It goes on through every borrow on its way, wherever the borrow is held. With `k := Pair{m: mut l}`, `k.m.text = ref t` makes `l` hold `t` too. So does `bag.items[0].text = ref t`, when the items are `mut` borrows of lines and the first is `mut l`.
- A store through a borrow adds to what the place holds and lets go of nothing. After `m.text = ref u`, `l` holds both `t` and `u`, until `l` itself, or `l.text`, is given a new value by name.
- `Push`, `Insert`, `Extend` and `Copy` through a `mut` borrow of a slice reach the slice the same way. `n.r.items.Push(ref u)`, with `n.r` a `mut` borrow of `names`, makes `names` hold `u`. Then `names` is not used past `u`'s block: `u is dropped before names, which borrows it`.

A struct with borrows in two fields holds them as one: what you read out of either field holds what both hold. A function the struct is lent to may put one where the other was, as a lexer points its token at a piece of its source with `l.tok = l.src[a:b]`. Nothing in a signature says which field ended up with what. So `kept := pair.first` cannot be used after what `pair.second` borrows is gone. Giving one field another borrow does not let go of the first; give the variable a whole new value for that.

A `mut` borrow in the struct ties what it points at to the struct. A sink that holds a source and a `mut` slice to push into is fine to write, `s.out.Push(s.source)`. The compiler accounts for it where the sink is built:

```snello compile_fail title="sink.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# struct Sink {
# 	source ref string
# 	out mut []ref string
# }
#
# func (s mut Sink) step() {
# 	s.out.Push(s.source)
# }
#
# func main() {
words := []ref string{}
{
	text := "text".Clone()
	sink := Sink{source: ref text, out: mut words} // ERROR "text is dropped before words, which borrows it"
	sink.step()
}
fmt.Println(len(words))
# }
```

From the line that builds `sink`, `words` holds what `sink` holds, whether or not `step` is ever called. Declare `text` where `words` is declared and the program compiles.

A value with one borrowed part, a slice of views or a struct with one `ref` field, is unchanged by this. It holds what that part holds, and giving the part another borrow lets go of the first.

A borrow read out of another, `q := r`, or out of a field, `q := l.text`, holds what that one held when it was read. `r` may then point elsewhere without freeing it. A `mut` borrow read through another, `m := cur ?? return`, keeps that one lent while it lives: `cur cannot be used while m may change it`.

## Closures

A closure borrows what it captures where it is made. Calling it is a use of what it borrows.

- **Moving what it captures.** Only a closure that runs once where it is written, called there, deferred or spawned, may move what it captures, and it moves it there. One held in a variable or passed to a call may run again, so a move in its body is refused: `s cannot leave the closure, which may run more than once`. It clones what it consumes instead.
- **Where a borrowing closure goes.** A closure that borrows is used where it is made: bound with `:=`, called, or passed to a call. It cannot be chosen by `if` or `match`, come out of a block, be assigned with `=` or be copied to another variable, since what it borrows would have to be followed from value to value: `a closure that borrows cannot be chosen by if or match, or come out of a block`, and `why: it is used where it is made, bound with :=, called, or passed to a call`. Choose inside the closure instead, or give each closure its own name.
- **A closure that borrows nothing** may go anywhere.

A closure that captures a borrow variable reads the variable when it is called. So the variable may not point elsewhere meanwhile: `r cannot change while g borrows it`. The closure reads what the variable views too, so it cannot also change the place viewed. `t := s.Trim(); g := func() { s = u; print(t) }` is `s cannot change while t borrows it`, since the write would free what `t` sees. Read the view first, or clone it.

A closure may not store a borrow in a variable declared outside it, since what the closure borrows lives only while it is called: `cannot store a borrow in r from inside a closure`, and `why: r is declared outside it, and what the closure borrows ends with each call`. Return the value from the closure, and assign it where the variable is declared.

## A `mut` parameter is the caller's

A function may change what a `mut` parameter holds, but not store in it a borrow of another parameter. The caller could not see that one now borrows the other, and would free it while the first still points at it. Where that is what the function is for, say so with `keep` ([keep: a borrow used after the call](/book/06-borrows/09-keep-a-borrow-used-after-the-call/)).

```snello compile_fail title="rename.snello"
# package main
#
# struct Label {
# 	text ref string
# }
#
func rename(l mut Label, name ref string) {
	l.text = name                     // ERROR "... keeps name after it returns, and its signature does not say so"
}
#
# func main() {}
```

The compiler follows the store however it is written:

- through a copy of the parameter, `m := l; m.text = name`;
- inside a literal, `l.inner = Inner{src: name}`;
- through a `mut` borrow held in a field of a parameter taken by value.

Storing what the parameter held already, `l.text = l.title`, is fine. Write `keep name ref string`, or take the value by value and own it.

A value may borrow its own data. It then stays where it is, and keeps that data, while the borrow is used. The caller's value may not be made to borrow its own data through a method, since the caller would not know.

```snello ignore
v.r = ref v.own                       // fine, while v stays where it is
w := v                                // ERROR "v cannot be moved: it holds a borrow of itself", when v.r or w.r is read after

func (v mut V) pointAtOwn() {
	v.r = ref v.own                   // ERROR "cannot store a borrow of v.own in v"
}
```

Keep an index instead, or keep the borrow in a value of its own beside the owner.

## Deferred calls

A deferred call runs when the function returns or panics, after every other use. It runs before the variables it borrows are dropped, which are declared before it.

It borrows only whole variables and their fields: its receiver, an argument, or what a deferred closure captures. A variable that holds no borrow is reached only when the call runs. So it may be read and changed before then, but not moved away or dropped:

```snello compile_fail title="deferred.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# struct Tally {
# 	n int
# 	name string
# }
#
# func (t mut Tally) Add(k int) {
# 	t.n += k
# }
#
# func consume(t Tally) {
# 	fmt.Println(t.name, t.n)
# }
#
# func main() {
t := Tally{n: 1, name: "t".Clone()}
defer t.Add(5)                        // fine: t is reached when the function returns
t.Add(1)
consume(t)                               // ERROR "t cannot be moved while the deferred call borrows it"
# }
```

A field of such a variable, or of what a borrow variable points at, is reached the same way. So `defer s.log.lines.Push("closed".Clone())` adds the line after everything the function pushed, and `defer show(ref s.log.name)` shows the name the function left. Until the call runs, the field may be read and given a new value, and neither it nor its variable may be moved.

An element is not reached so: `defer show(ref xs[0])` is refused, since the slice may grow before the call runs. Neither is a field through a pointer or a borrow. Defer a closure that makes the call instead.

The variables declared after a `defer` are dropped before that call runs, the last declared first, as their blocks would drop them. So a deferred call cannot see a borrow of one of them. `defer show(r)`, then `r.inner = mut later` with `later` declared after the `defer`, is refused: `later is dropped before the deferred call, which borrows it`. Declare `later` before the `defer`.

### What a deferred call holds

- **A borrow variable**, such as the receiver of `defer s.cleanup()` in a method on `s mut Server`, is read by the call when it runs. So it may not be pointed elsewhere before then. What it points to is held as the variable would hold it: the place it views cannot be given a new value before the call runs, since that would free what the view sees. `t := s.Trim(); defer show(t); s = u` is `s cannot change while the deferred call borrows it`. `defer show(ref s)` reads `s` as it is when it runs, and `s` may change.
- **A deferred print or built-in**, `defer fmt.Println(s)` or `defer print(s)`, saves its arguments when the `defer` runs, a view of each. What it sees is held until the call runs: `s = u` after it is `s cannot change while the deferred call borrows it`. A `Copy` value, an `int`, is saved whole and may change.
- **A part of a value the statement makes**, `defer fmt.Println(of("d").a)`, has nothing to view by then, as the `defer` drops the value it made: `a deferred call reads what it prints when it runs, after the defer statement drops of(...)`, and under it, `keep of(...) in a variable first, and print from it`. A value made whole, `defer fmt.Println(of("d"))`, is the call's own, and is printed as it is.
- **Anything else may move or die before the call runs**, and is refused where the call is deferred: an element, `defer show(ref xs[0])`; what a borrow points to; a value that holds a borrow; a closure that borrows, called or passed. The message is `a deferred call borrows only a whole variable or a field of one, one that is a borrow or holds none`, and `why: ref xs[0] is not one`.
- **A local of an inner block** is dropped when the block ends, before the call runs. `{ t := "inner".Clone(); defer show(ref t) }` is `t is dropped before the deferred call, which borrows it`.

Take the value whole, or make the call before the function returns.

## `Drop`

A type with a `Drop` may read what it borrows when it is dropped, so what it borrows must outlive it. Variables are dropped last declared first, so a value declared after the one that borrows it is dropped first:

```snello compile_fail title="drop.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# struct Peek impl Drop {
# 	src ref string
# }
#
# func (p mut Peek) Drop() {
# 	fmt.Println("drop", *p.src)
# }
#
# func main() {
# 	s := "outer".Clone()
p := Peek{src: ref s}
{
	t := "inner".Clone()
	p.src = ref t                     // ERROR "t is dropped before p, which borrows it"
}
# }
```

Replacing such a value, `p = Peek{...}`, runs the old one's `Drop` there, which is a use too. A type without a `Drop` anywhere in it borrows only until its last use, like any other.
