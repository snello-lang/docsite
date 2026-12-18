---
title: "17. Errors"
description: "How to declare error types with the Error trait, write their messages and causes, pass errors on with ?, and read what a panic prints."
---
An error in Snello is a value. A function that can fail returns a `Result<T, E>`, as [Result<T, E>](/book/08-option-result/02-resultt-e/) shows. `E` is a type the program declares: an enum with one variant per thing that can go wrong, or the trait `Error` itself when the caller only needs a message.

This chapter is about `E`. It shows what makes a type an error, the message and the cause the language writes for it, how `?` passes an error on when the types differ, and how a chain of causes is kept and printed. It ends with the errors of the standard library, what a panic prints, and the messages the compiler gives.

[`examples/errors/errors.snello`](https://github.com/snello-lang/snello/blob/main/examples/errors/errors.snello), in Snello's repository, is a program built on this chapter.
