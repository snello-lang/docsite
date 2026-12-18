---
title: "13. Arenas and indices"
description: "How to build linked data, a tree with parent links or a graph, by keeping every node in one arena and linking the nodes by index."
---
[Owned pointers](/book/07-owned-pointers/) built a list and a tree from owned pointers. [The rules of borrowing](/book/06-borrows/04-the-rules/) said what a borrow cannot do: live in a struct. Between them they leave one shape of data out:

- a node that points back at its parent;
- a graph whose nodes point at each other;
- a cache that is both a map and a list.

Each needs a link that does not own what it names, and Snello has no such pointer. The answer is the one Go programmers already know from any code that cares about speed: put every node in one container and link them by position.

This chapter shows that shape written by hand and its one hole, then the standard library's `arena` package, which closes it. It shows how a stale index is caught, how to walk an arena, a tree built on one, how to change two values of one arena, and when to reach for something else.

The tree is cut from the [tree example](https://github.com/snello-lang/snello/blob/main/examples/tree/tree-arena.snello) in Snello's repository.

The reasoning behind arenas is in the design note [Arenas and indices](https://github.com/snello-lang/snello/blob/main/_docs/design/02-arenas-and-indices.md).
