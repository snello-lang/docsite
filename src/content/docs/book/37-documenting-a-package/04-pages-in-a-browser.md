---
title: "37.4. Pages in a browser"
description: "snello doc -http serves the same pages to a browser, for every standard package, builtin among them, and every package of the module it runs in."
---
```
$ snello doc -http
Serving the documentation at http://localhost:6060/
```

`snello doc -http` serves the same pages to a browser, for every standard package, `builtin` among them, and every package of the module it runs in. At the left, a tree lists every package under its group, the language's `builtin`, the standard library and the module's own, the current package open with its names, each with a badge of its kind: S for a struct, E an enum, Tr a trait, T another type, F a function, M a method, C a constant, V a variable. A page opens on a banner with the package as its title and its first sentence; then come the package's comment and examples as its **Overview**, its names with their first sentences as its **Topics**, and each declaration as written, with an anchor of its own, its comment with its links to the pages they name, its examples, a type's methods under it and a trait's implementors; at the right, what is on the page, the part being read marked. The filter at the foot of the tree, which `/`, ⌘K or Ctrl-K reach, finds any package or exported name: first the names that are what you typed, then those that begin with it and those that hold it, and last those that hold its letters in order, so that `string` lists the type `string` first and `bld` still finds `strings.Builder`. The code on a page is colored, and every block of it has a copy button; **Copy page** copies the page as the terminal prints it with `-all`. A button switches between the light and the dark theme, which follows the system's until it is pressed. A page is made when it is asked for, from the package as it is on disk then, so an edit shows on the next reload; nothing is written to disk.

The server answers the local machine alone: it listens on `localhost:6060`, or on the address `-http=HOST:PORT` names, warning when that address is not the local machine's, and answers only a browser that asks for it by a local name, so that a page of another site cannot read a private module through it. It runs until it is stopped, with Ctrl-C.
