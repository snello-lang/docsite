---
title: "7.1. When to use a pointer"
description: "Which tool to use for each job a pointer does in Go, and why *T is for recursive types: a borrow, an option, Rc, Arc or an arena does the rest."
---
A struct holds its fields inline, wherever it lives: in a variable, a field, an element of a slice. That is the default, and most structs never need a pointer.

In Go a pointer does several jobs. It lets a method change a struct, passes a large struct cheaply, shares one value between several parts of a program, stands for a missing value with `nil`, and links a recursive type. Go can use one tool for all of them because its garbage collector frees the value once nothing points to it.

Snello has no collector: every value has an owner that frees it. So each job has a tool that says who owns what, and `*T` is the tool for one of them.

| To | Use | Not `*T`, because |
|---|---|---|
| change a struct in a method | a `mut` receiver: `func (c mut Counter) Add(by int)` | the method borrows the caller's struct for the call, and nothing is allocated |
| pass a struct to a function without copying it | `ref T` to read it, `mut T` to change it | a borrow is one word and ends with the call |
| let a value be missing | `T?` | the option holds the struct inline, with a flag; nothing is allocated |
| give back a value a function made | the value itself | the caller becomes its owner; a move copies the struct's bytes once |
| link a recursive type: a list, a tree, an expression | `*T`, or `*T?` where the chain ends | **this is what `*T` is for**: a type cannot hold itself by value |
| share one value between several owners in a task | `rc.Rc<T>`, with `rc.Weak<T>` for a link back | a pointer has one owner and is never copied |
| share one value between tasks | `sync.Arc<T>`, holding a `sync.Mutex<T>` to change it | the same, and the value crosses tasks, so it must be `Send` |
| build a graph: cycles, parent links, nodes that name each other | an arena, `arena.Arena<T>`, and an `arena.Index<T>` for each link ([Arenas and indices](/book/13-arenas-and-indices/)) | owned pointers cannot form a cycle |

Each row in code: the struct passed and changed with no pointer, and the pointer only where the type holds itself:

```snello title="tools.snello"
# package main
#
# import (
# 	"arena"
# 	"fmt"
# 	"rc"
# 	"sync"
# )
#
# struct Counter {
# 	n int
# }
#
# struct Config {
# 	name string
# 	ports []int
# }
#
# struct Person {
# 	name string
# 	friends []arena.Index<Person>
# }
#
func (c mut Counter) Add(by int) { c.n += by }      // changes the caller's Counter
func describe(c ref Config) string { return c.name.Clone() } // reads it, copies nothing
func rename(c mut Config, to string) { c.name = to } // changes it, copies nothing
func load() Config { return Config{name: "edge".Clone(), ports: []int{80, 443}} } // the caller owns it

struct Server {
	name  string
	proxy Config?               // may be missing, held inline
}

struct Node {
	value string
	next  *Node?                // the one place a pointer is needed
}

# func main() {
shared := rc.New(load())        // two owners in one task
other := shared.Clone()
hits := sync.NewArc(sync.NewMutex(0)) // one counter for every task

people := arena.New<Person>()   // Ann and Bob name each other
ann := people.Insert(Person{name: "Ann".Clone(), friends: []arena.Index<Person>{}})
bob := people.Insert(Person{name: "Bob".Clone(), friends: []arena.Index<Person>{ann}})
# 	fmt.Println(describe(shared.Get()), other.StrongCount(), people.Len())
# }
```

A Go program also returns `&local` and keeps using it, which works there because the collector keeps the variable alive. Snello has no such pattern. `&` takes no address: it moves a value to the heap. A borrow of a local cannot leave its function: `s ends with ..., so a borrow of it cannot be returned`. Return the value, and the caller owns it.

One more reason to use `*T` is a cost, measured rather than assumed. A large struct that moves often, kept in a slice that is sorted or handed from owner to owner, moves as one word through a pointer instead of all its bytes. The price is one allocation each, and a load to reach it.

Every row keeps memory safe without a collector:

- A pointer has one owner, and its value is freed when that owner is dropped ([Dropping](/book/05-ownership/07-dropping/)).
- A borrow is checked never to outlive what it borrows ([Borrows: ref and mut](/book/06-borrows/)).
- `Rc` and `Arc` free their value with the last handle, and a `Weak` link does not keep it alive.
- An arena frees its values with the arena, and an `Index` to a value it removed finds nothing.
