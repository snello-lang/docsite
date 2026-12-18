---
title: "28.6. What the compiler checks"
description: "What may be spawned for a handle: Send arguments and a Send result, no borrow, and the messages the compiler prints when one is not."
---
A call spawned for a handle is checked as a `spawn` statement's is. Every argument, every variable a closure captures and a receiver taken by value is `Send`, and moves into the task, with the messages of [What the compiler checks](/book/10-concurrency/03-what-the-compiler-checks/). A borrow cannot be spawned.

The result is `Send` too, since the handle carries it to the task that joins. The compiler refuses:

- a call returning an `rc.Rc<int>`, with `cannot spawn for a handle`, and `why: rc.Rc<int> stays in its task`;
- a call lending a borrow in, which is how a function comes to return one, as the statement refuses it: `a task cannot be given a borrow`.

A program that names the handle's type, in a field or a parameter, writes `task.Handle<T>` and imports `task`. A program that only writes `h := spawn f(x)` and `h.Join()` names nothing and imports nothing.
