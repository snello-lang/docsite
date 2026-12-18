---
title: "1.3. What you get for it"
description: "The three things the compiler guarantees before a program runs, and the rules you learn in return."
---
Snello gives you three things, all checked before the program runs:

- **No use after a move or a free.** A value is never used after it was moved or freed.
- **No two changes at once.** Two parts of a program never change one value at the same time, since a `mut` borrow excludes every other use for as long as it lives.
- **Nothing freed twice or forgotten.** The compiler places the drops, and a debug build counts them, as [Checking the drops](/book/05-ownership/08-checking-the-drops-snello-build--debug/) shows.

The cost is a set of rules to learn, six of them for borrows. [Ownership](/book/05-ownership/) and [Borrows](/book/06-borrows/) state them in full. Each rule comes with the message you see when you break it, and the idiom that fixes it. Every message in this book is the one the compiler prints.
