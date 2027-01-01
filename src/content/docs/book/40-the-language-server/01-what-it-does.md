---
title: "40.1. What it does"
description: "What the language server gives an editor: errors and fixes as you type, hover, navigation, rename, completion, formatting and colours."
---
The language server checks your files as you type, and answers what an editor asks about them. The server tells the editor what it does, so an editor never asks for what it cannot give.

## Errors as you type

- **Every error, as you type.** Every syntax error and every error of the checker, the borrow checker's included, is shown on the file and the word it names, as an editor underlines an error. It comes with what to write instead, where the compiler knows it. The other places it names, where a value was borrowed, moved or is still used, are beside it, each a link. A change is checked before the next keystroke: a whole package, its tests included, takes about 2 ms on an eight-core arm64 Mac.
- **Quick fixes.** An error shows its reason, what to write, and the places it names as links, as in the terminal; [Reading an error](/book/02-getting-started/04-reading-an-error/) shows its parts. Each fix the terminal shows is a quick fix here, applied with a click. The server checks the program with the fix first, so the fix appears a moment after the error. Two more fixes leave a part for you to fill in: the missing arms of a `match`, and the missing methods of a trait.
- **Every platform's files.** A file for another system, `poll_windows.snello` open on a Mac, is checked for its own system, with nothing to set. An error only that system's build has says so: `on windows/amd64: x is not defined here`, with `write: x := ...` under it.
- **Test files too.** A package's test files are checked as `snello test` loads them, so an error in a test is shown on the test file.
- **One-file programs.** A directory in which more than one file declares `main`, as [`examples/tree/`](https://github.com/snello-lang/snello/tree/main/examples/tree) in Snello's repository does, holds programs of one file each. Each is checked alone, as `snello build FILE` builds it.
- **Through a syntax error.** While a file does not parse, its package cannot be checked. Hover and definition answer nothing in that file, and the files beside it keep the answers of the last check until the error is fixed.

## What it reads

- **Your files are only read.** The server never fetches a module or writes `snello.lock`. Required modules come from the module cache. A module the cache does not hold is reported with the command that fetches it, `snello fetch`.
- **The editor's text, not the disk's.** A file open in the editor is checked as the editor holds it, saved or not. A file of the package that is not open is read from the disk. A package edited in one window and imported in another is checked as it stands in the editor. A new file joins its package once it is saved.

## Hover

Pointing at a part of the code shows:

| On | Hover shows |
|---|---|
| a name | the declaration as the checker types it, with its doc comment below: `func Largest<A: Shape, B: Shape>(a ref A, b ref B) f64`, a struct with its fields, a trait with its methods, `var count int`, `const Pi f64 = 3.141592653589793` |
| an operator, a literal or a parenthesis | the type of its expression |
| a package's name, its import's path or the package clause | the package's own comment, as `snello doc` prints it |
| a name the language declares, `Eq`, `int`, `len`, `true`, `Some`, or a method of one of its types, `xs.Push`, `s.Contains`, `o.IsSome`, `n.CheckedAdd(1)` on any integer | the comment the `builtin` package writes for it |
| a form the language writes with its own syntax, `map`, `chan`, `[]`, `*` or `?` in a type, or `ref` and `mut` in a type or at a call | the form as written there, `map[string]int`, with its comment |
| a keyword, `spawn`, `match`, `defer`, `select`, `impl` and `super` among them; the language's own operators, `x?`, `x ?? y`, `<-`, `&`, `=>`, `...`, `@` and a pattern's `\|` and `..=`; the blank name `_` | its comment |
| an arithmetic operator, a comparison or a compound assignment, `+`, `<`, `+=` | the type of what it gives, with the comment of the standard trait behind it, `Add` or `Ord` |
| `Result` in a type, or a name in an attribute | the comment of what it names |
| a parameter of a function without a body | its declaration |
| `f.default`, `f.name` or `f.type` of a field `fields(T)` gives, in an expression or in a type | the comment of `fields` |
| a guard's `if`; in a match on a type, an arm's `\|` and its kind, `struct` or `enum` | the pattern's comment |

The blank name `_` has its comment wherever it stands. In `builtin`'s own file, a name it declares or uses has its comment too.

## Finding your way

- **Go to definition.** From a name to where it is declared: in the file, in another file of the package, in another package of the module or of a module it requires, or in the standard library. A method called through a trait bound goes to the trait's method. On an import's path or a package clause, definition opens the package's file that carries its comment.
- **The standard library's files.** The standard library is inside the compiler. So the server writes the file it is asked about to `std/` in this version's part of Snello's cache directory, read-only, and opens that copy. The cache directory is the one `SNELLO_CACHE` names, or `snello/` in your user cache. Hover and definition work in the copy, and it shows no errors, since it is the library's own code. With `SNELLO_CACHE=off`, the server says it cannot. A name the language declares, and a form, go to where `builtin` documents it, in the same read-only copy.
- **Outline.** A file's declarations as a tree: its structs with their fields, its enums with their variants, its traits with their fields and methods, and each type's methods under it, then its functions, variables and constants. It comes from the file's syntax, so a file with type errors still has its outline.
- **Workspace symbols.** Every declaration of the module, found by a few of its letters in order: `lgst` finds `Largest`. The module is the one of each open file, and of the folder the editor has open, found by its `snello.mod`.
- **References.** Every use of a name across the packages that can name it: its own package, tests included, and every package of the module that imports it, directly or through another. Two traits of the same name in different packages, such as the two `Shape` traits of [`examples/packaged/`](https://github.com/snello-lang/snello/tree/main/examples/packaged), are told apart.
- **Counts over declarations.** Over each function, type, trait and method, and each constant and variable of a package, the count of names that refer to it, `4 references`. Over a trait and its methods, the count of what implements them, `2 implementations`. In VS Code, a count opens the list; any editor with code lenses shows it. The counts follow what you type in the file, and those of other packages follow when you save.
- **Go to implementations.** From a trait to the types that implement it, through a trait that refines it too, and from a trait's method to theirs.

## Rename

Rename changes a name at its declaration and at every use, across the module and on every platform's files, in one edit the editor applies at once.

It refuses:

- a name of the language, of the standard library or of a module you require;
- a package's name;
- a new name that is a keyword.

A method is renamed with every method it shares a dispatch with: a trait's method with each type's method that implements it, and each trait's that overrides it, from whichever of them you start. A method that shares its dispatch with one of a trait the language declares, `Clone`, keeps its name.

Before it answers, the server checks the packages with the new name:

- A rename the checker would refuse is refused with the checker's own message. Renaming `Largest` to `Area` in [`examples/packaged/shapes`](https://github.com/snello-lang/snello/tree/main/examples/packaged/shapes) says `renaming Largest to Area: main.snello:19:2: package shapes does not compile`, and its `why:` line ends in the checker's `area.snello:25:6: Area redeclared in this block; first declared at 22:6`.
- A rename that would compile and do something else is refused too: a name that would then refer to another declaration, or a method that would then override, or stop overriding, one it does not now.

While a package that uses the name does not compile, rename waits for it to.

## Writing code

- **Completion.** After a dot, the members of what is before it: a value's fields and methods, its traits' and its bounds' among them, or the exported names of a package. On a name, every name visible there, the innermost first: the locals in scope, the parameters, the package's names, the imports and the language's, then the keywords. It never offers a local declared further down. Where a pattern begins, in a `match` for one, it offers the cases of the value: an enum's variants, `Some` and `None`, `Ok` and `Err`. In an import's quotes, it offers the standard library's packages, your module's and those of the modules it requires. The list comes in the same order every time, and nothing is offered in a string or a comment.
- **Auto import.** You need not import a package before you use it. Type its name, or its name and a dot, `strings.`, and choose: the import is added for you, in its place in the file. Packages of the standard library, of your module and of the modules it requires are offered, each with its path beside it, so `crypto/rand` and `math/rand` are told apart.
- **Programs and tests to run.** The server tells the editor where each program's `main` is, and each test, benchmark and example, with the `snello` command that runs it alone. So the editor can put a run button beside each one, and list a package's tests. The server reads them from the file as you type, saved or not, and a file that does not parse keeps the list it had.
- **Formatting.** Format Document, and a save with format on save, lay the file out as `snello fmt` does, as [Formatting](/book/32-the-snello-command/05-formatting/) shows, with its imports grouped by the module above it. It formats the text as the editor holds it, saved or not. The editor's own settings of tabs and spaces are not read: a Snello file has one form. Only the lines that change are edited, so the editor keeps its marks and folds on the rest. A file that does not parse is left as it is, its errors already shown.

## Colours from the checker

Each name is coloured for what the checker resolved it to: a package, a struct, an enum, a trait, a type, a type parameter, a function, a method, a field, a variant, a variable or a parameter.

- Constants and package variables are marked read-only.
- A variable or parameter that holds a `mut` borrow is marked mutable.
- The language's own names, `int`, `len`, `true` and a method like `xs.Push`, are marked as the default library's.
- Keywords and attributes, `@cli.Help`, are coloured too.

A new name the language adds is coloured as soon as the compiler knows it, with nothing for the editor to update. A change to one file colours the others again, so a function made a variable elsewhere changes colour where it is used. While a file does not parse, it keeps the colours it had until it parses again.

Comments, strings, numbers and operators keep the colours of the extension's grammar, which also colours everything before the server first answers.
