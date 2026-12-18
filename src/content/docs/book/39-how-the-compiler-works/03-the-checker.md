---
title: "39.3. The checker"
description: "How the checker decides every type, move, borrow and crossing of a task before any code is written, and the passes it runs to do it."
---
The checker decides everything about meaning before any code is written: every expression's type, every move, every borrow, every value that crosses a task.

It walks a package's files a phase at a time. So a declaration in one file is known to every other before any body is entered:

```mermaid
flowchart TD
    a["imports and declared names<br/>of every file"] --> b["trait lists, then types<br/>and their cycles"] --> c["constants and<br/>default field values"] --> d["signatures, impl lists,<br/>attributes"] --> e["initializers of variables"] --> f["bodies, one walk each"]
    f --> g["types of expressions,<br/>inference of type arguments"]
    g --> h["lowering: each body as the<br/>program evaluates it"]
    h --> i["moves and borrows: decided<br/>on the body's form and its flow graph"]
    i --> j["after every body: what each<br/>function keeps, and the<br/>cycles among calls"]
```

## Inside a body

First the typing walk decides the types. Then the body is lowered to a form: a list of instructions in the order the program evaluates them. The instructions are reads, moves, borrows, calls, stores and drops, in blocks joined by the edges control can take. [Ownership on a lowered form](https://github.com/snello-lang/snello/blob/main/_docs/design/16-ownership-on-a-lowered-form.md) has the design.

Running the passes on this form, rather than on the syntax tree, lets a compound assignment, a call's arguments or an `if` used as a value be checked in the order they run. A body that does not type is not checked by them, since what they would say follows from the typing's refusal.

The passes over the form:

- **Moves.** The move pass keeps the set of places moved at each point, and joins the paths where they meet. So a value moved in one arm of an `if` is gone after it, and one moved inside a loop is gone on its next pass, as [Moves in branches and loops](/book/05-ownership/04-moves-in-branches-and-loops/) shows.
- **Borrows.** The borrow pass records every borrow and every use on the body's flow graph. It decides where each borrow is live by three passes over the graph. That is how a program never writes a lifetime, as [How long a borrow lives](/book/06-borrows/05-how-long-a-borrow-lives/) shows; [Borrow checking](https://github.com/snello-lang/snello/blob/main/_docs/design/10-borrow-checking.md) has the algorithm.
- **What a value lends.** The places and temporaries a borrow in a value is of are followed back through the instructions that make the value. So the check of what a `return` lets out, and the rule that no borrow of a temporary outlives its statement, see a literal, a call, an `if` or a tuple the same way, whatever the expression's shape.
- **Captures.** The form says what each closure captures, by copy, by move or as a borrow of one kind or the other, as [Structs and closures that hold a borrow](/book/06-borrows/10-structs-and-closures-that-hold-a-borrow/) shows.

## After every body

Once every body is walked, the keeping pass finds the parameters each function lets outlive the call, by storing, returning or sending them. A function keeps what the functions it calls keep.

`Send` is a property of a type. It is computed from the type's structure where a value crosses a task, and never declared, as [Send: what may cross](/book/10-concurrency/02-send-what-may-cross/) shows.

Generic uses are inferred from their arguments, and each instance is recorded, as [How generics compile](/book/12-generics/04-how-generics-compile/) shows.

## What the checker hands on

The checker hands the emitter its results: the type of each expression, the moves, the captures and whether each is a copy, the instances of generics, and what each function keeps. The emitter decides nothing about ownership itself. [Lowering](https://github.com/snello-lang/snello/blob/main/_docs/design/07-lowering.md) records that contract.
