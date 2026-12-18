---
title: "11.14. An instance of a generic trait as a type"
description: "An instance of a generic trait with every argument given is a type: a slice of it holds values of different types that implement it."
---
An instance with every argument given is a type, as a trait's name is. Its value is a trait value, which does what a `Shape` value does. Take a trait a program declares for the events it raises:

```snello
# package main
#
# import "fmt"
#
# struct Order {
# 	id    int
# 	total int
# }
#
trait Listener<E> {
	func (l mut Self) On(e ref E)
	func (l mut Self) OnAll(es ref []E) {
		for i := 0; i < len(es); i++ { l.On(ref es[i]) }
	}
}

struct Audit impl Listener<Order> { seen int }
struct Revenue impl Listener<Order> { sum int }
struct Logged<E> impl Listener<E> { prefix string }
#
# func (a mut Audit) On(e ref Order)    { a.seen++ }
# func (r mut Revenue) On(e ref Order)  { r.sum += e.total }
# func (l mut Logged<E>) On(e ref E)    { fmt.Println(l.prefix) }

func notify<E>(ls mut []Listener<E>, e ref E) {
	for i := 0; i < len(ls); i++ { ls[i].On(e) }
}
#
# func main() {

listeners := []Listener<Order>{Audit{seen: 0}, Revenue{sum: 0}, Logged<Order>{prefix: "order seen"}}
notify(mut listeners, ref Order{id: 1, total: 30})
# }
```

`[]Listener<Order>` holds listeners of different types, which a bound cannot: `L: Listener<Order>` stands for one type in each instance of the code. It holds a value of any type that implements that instance, `Audit` or `Logged<Order>`.

- **Each instance is its own type:** `Listener<Order> and Listener<Refund> are two instances of Listener, each its own type`.
- **In generic code the argument may be a type parameter**, as `notify` writes it, and a field may hold one, `struct Bus<E> { listeners []Listener<E> }`.
- **An argument cannot be a borrow**, `Listener<ref string>`, since the value would hide it.

Ranging over an iterator needs no trait of this kind: `range` takes any type with `Next`, by its shape.

## Its methods

Its methods are the instance's, called through its table: `On` and the default `OnAll`. A method the table cannot hold is refused, as on any trait value, and the compiler names the method and the reason:

- one written with `Self`;
- one with type parameters of its own, which is one function for each type argument.

For the same reason, such a value meets its own instance as a bound only when its trait has no such method.

## One argument per type

A type implements a generic trait at one argument, counting the traits it reaches through refinement. With `trait Refunds: Listener<Refund>`, `struct Audit impl Listener<Order>, Refunds` is refused: `Audit implements Listener<Order> and through Refunds, Listener<Refund>: a type implements a generic trait at one argument`.

So which `Listener` a type implements has one answer, and a bound's arguments are read off it. With `struct Counter impl Listener<i64>`, `send<E, L: Listener<E>>(l mut L, e E)` is called `send(mut counter, 5)`. `E` is an `i64` from `Counter`'s instance, and the 5 is an `i64` with it. A type that implements none is named: `cannot infer the type parameter E of count: Blob implements no Listener`.

## What it costs

The value costs what a trait value costs: one allocation when it is made and one indirect call per method call. There is a table for each pair of a type and an instance, built when the program is compiled.
