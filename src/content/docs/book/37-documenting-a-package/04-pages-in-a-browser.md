---
title: "37.4. Pages in a browser"
description: "snello doc -http serves the same pages to a browser, for every standard package, builtin among them, and every package of the module it runs in."
---
`snello doc -http` serves the same pages to a browser. It serves every standard package, `builtin` among them, and every package of the module it runs in:

```text
$ snello doc -http
Serving the documentation at http://localhost:6060/
```

## What a page shows

At the left, a tree lists every package under its group: the language's `builtin`, the standard library and the module's own. The current package is open, with its names. Each name has a badge of its kind:

| Badge | Kind |
|---|---|
| S | a struct |
| E | an enum |
| Tr | a trait |
| T | another type |
| F | a function |
| M | a method |
| C | a constant |
| V | a variable |

A page opens on a banner with the package as its title and its first sentence. Then come:

- the package's comment and examples, as its **Overview**;
- its names with their first sentences, as its **Topics**;
- each declaration as written, with an anchor of its own, its comment with its links to the pages they name, its examples, a type's methods under it and a trait's implementors.

At the right is what is on the page, with the part being read marked.

The filter at the foot of the tree finds any package or exported name. `/`, ⌘K or Ctrl-K reach it. It lists first the names that are what you typed, then those that begin with it and those that hold it, and last those that hold its letters in order. So `string` lists the type `string` first, and `bld` still finds `strings.Builder`.

The code on a page is colored, and every block of it has a copy button. **Copy page** copies the page as the terminal prints it with `-all`. A button switches between the light and the dark theme. The theme follows the system's until the button is pressed.

A page is made when it is asked for, from the package as it is on disk then, so an edit shows on the next reload. Nothing is written to disk.

## Who the server answers

The server answers the local machine alone:

- It listens on `localhost:6060`, or on the address `-http=HOST:PORT` names. It warns when that address is not the local machine's.
- It answers only a browser that asks for it by a local name, so that a page of another site cannot read a private module through it.

It runs until you stop it with Ctrl-C.
