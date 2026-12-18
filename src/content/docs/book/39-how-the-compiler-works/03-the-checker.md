---
title: "39.3. The checker"
description: "The checker decides everything about meaning before any code is written: every expression's type, every move, every borrow, every value that crosses a task."
---
The checker decides everything about meaning before any code is written: every expression's type, every move, every borrow, every value that crosses a task. It walks a package's files a phase at a time, so that a declaration in one file is known to every other before any body is entered.

```mermaid
flowchart TD
    a["imports and declared names<br/>of every file"] --> b["trait lists, then types<br/>and their cycles"] --> c["constants and<br/>default field values"] --> d["signatures, impl lists,<br/>attributes"] --> e["initializers of variables"] --> f["bodies, one walk each"]
    f --> g["types of expressions,<br/>inference of type arguments"]
    g --> h["lowering: each body as the<br/>program evaluates it"]
    h --> i["moves and borrows: decided<br/>on the body's form and its flow graph"]
    i --> j["after every body: what each<br/>function keeps, and the<br/>cycles among calls"]
```

Inside a body the typing walk decides types, and then the body is lowered to a form: a list of instructions in the order the program evaluates them, reads, moves, borrows, calls, stores and drops, in blocks joined by the edges control can take (`16-ownership-on-a-lowered-form.md`). The move pass runs over the form and keeps the set of places moved at each point, joining the paths where they meet, so that a value moved in one arm of an `if` is gone after it, and one moved inside a loop is gone on its next pass (chapter 5). The borrow pass records every borrow and every use from the form's instructions on the body's flow graph and decides where each borrow is live by three passes over the graph, which is how a program never writes a lifetime (chapter 6, and `10-borrow-checking.md` for the algorithm). What a value lends, the places and the temporaries a borrow in it is of, is followed back through the instructions that make the value, so the check of what a `return` lets out and the rule that no borrow of a temporary outlives its statement see a literal, a call, an `if` or a tuple the same way, whatever the expression's shape. The form also says what each closure captures, by copy, by move or as a borrow of one kind or the other (chapter 6), and which places move, for the emitter. Running the passes on the form rather than on the syntax tree is what lets a compound assignment, a call's arguments or an `if` used as a value be checked in the order they run; a body that does not type is not checked by them, since what they would say follows from the typing's refusal. Once every body is walked, the keeping pass finds the parameters each function lets outlive the call, by storing, returning or sending them, since a function keeps what the functions it calls keep. `Send` is a property of a type, computed from its structure where a value crosses a task and never declared (chapter 10). Generic uses are inferred from their arguments and each instance is recorded (chapter 12); the type arguments of every generic call go into the checker's tables, since the emitter writes one copy per instance.

What leaves the checker is a set of tables keyed by the syntax tree's nodes: the type of each expression, the moves, the captures and whether each is a copy, the instances of generics, and for each function what it keeps. The emitter reads those tables and decides nothing about ownership itself; that is the contract `07-lowering.md` records.
