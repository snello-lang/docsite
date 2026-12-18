---
title: "28.6. What the compiler checks"
description: "The call is spawned as a statement's is: every argument, every variable a closure captures and a receiver taken by value is Send and moves into the task,…"
---
The call is spawned as a statement's is: every argument, every variable a closure captures and a receiver taken by value is `Send` and moves into the task, with the messages of chapter 10, and a borrow cannot be spawned. The result is `Send` too, since the handle carries it to the task that joins. A call returning an `rc.Rc<int>` is refused with `cannot spawn for a handle: rc.Rc<int> stays in its task`; a call lending a borrow in, which is how a function comes to return one, is refused as the statement refuses it, `a task cannot be given a borrow`. The handle's type is written `task.Handle<T>` by a program that names it, in a field or a parameter, which imports `task`; a program that only writes `h := spawn f(x)` and `h.Join()` names nothing and imports nothing.
