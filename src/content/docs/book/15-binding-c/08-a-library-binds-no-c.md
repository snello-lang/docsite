---
title: "15.8. A library binds no C"
description: "The standard library and every library of x bind no C; what a library needs of the system becomes a primitive of the standard library."
---
Binding C is for a program's own packages. A library written for others, the standard library or a library of `x`, binds no C:

- **A library that binds C is one a Snello programmer could not have written,** and the C it holds is code whose memory safety rests on the hand that wrote it, which the compiler does not check.
- **What a library needs of the system becomes part of the standard library instead,** asked for in an issue in [Snello's repository](https://github.com/snello-lang/snello/issues). Each such primitive is one call of the system, with its logic in Snello, in the shape `os.Open` and `net.Listen` have: a `Result` for what can fail, an owned value with a `Drop` for what must be given back, and no descriptor, handle or address handed to the program.

A mapped file, a lock on a file, a watched directory, the terminal and the options a server sets on a socket came this way: [Mapped files](/book/52-mapped-files/), [Locking a file](/book/53-locking-a-file/), [Watching a directory](/book/54-watching-a-directory/), [The terminal](/book/55-the-terminal/) and [Options set before listening](/book/41-networking/10-options-before-listening/).

Your program may still bind C, through a package of its own, as this chapter shows.
