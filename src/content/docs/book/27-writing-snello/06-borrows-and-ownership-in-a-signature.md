---
title: "27.6. Borrows and ownership in a signature"
description: "How a signature says what a function does with its arguments, and which type to choose for an identifier, a struct or a shared value."
---
A signature says what a function does with what it is given:

- A parameter the function only reads is `ref T`: `func Parse(text ref string)`.
- A parameter it changes is `mut T`.
- A parameter it keeps, stores or gives away is `T`, owned.
- A function that gives back a view of what it was lent returns `ref T`. The caller's value outlives the view, and the checker holds it to that ([Returning a borrow](/book/06-borrows/08-returning-a-borrow/)).

An owned value is moved, not copied: `.Clone()` is written only where two owners are wanted.

A number or a string that means something the compiler should keep apart, such as an identifier, a unit or a kind of key, is a type of its own, `type OrderID int`. It is converted where it meets a plain number, `OrderID(n)`. `type` declares nothing else.

A struct is held and passed by value, lent with `ref` or `mut`, and optional as `T?`. `*T` is written in two places:

- where a type holds itself, `*Node?`;
- where a large struct that moves often is measured to move faster through one.

A value with several owners is an `rc.Rc<T>`, a `sync.Arc<T>` across tasks, or an arena's `Index<T>` when its links can form a cycle. [When to use a pointer](/book/07-owned-pointers/01-when-to-use-a-pointer/) has the table.
