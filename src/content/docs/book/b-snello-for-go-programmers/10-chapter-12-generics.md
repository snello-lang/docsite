---
title: "B.10. Chapter 12: Generics"
description: "How Snello's generics compare with Go's: angle brackets, traits as bounds, operators and indexing on your own types, and inference from fields."
---
This page maps [Generics](/book/12-generics/) onto Go.

| In Go | In Snello |
|---|---|
| `type List[T any] struct { items []T }` | `struct List<T> { items []T }`: angle brackets, and no bound means no constraint |
| `List[int]{}` | `List<int>{}` |
| `func (l *List[T]) Push(v T)` | `func (l mut List<T>) Push(v T)` |
| `func (l List[int]) Sum()` declares a type parameter named `int` | Refused: `a method's receiver names the type's parameters`, so a receiver's argument is a fresh name |
| A `T` value copies, whatever `T` is | A `T` value moves, unless the parameter is bounded `T: Copy` |
| `[T comparable]`, `[T cmp.Ordered]` | `<T: Eq>`, `<T: Ord>`: traits as bounds ([Traits as bounds](/book/11-traits/09-traits-as-bounds/)) |
| Operators only on the built-in types | `struct Vec2 impl Add, Mul<f64>`, with `Add` and `Mul` methods: `a + b` is `a.Add(b)`, a direct call ([The standard traits](/book/11-traits/11-the-standard-traits/)) |
| `c[k]` only on slices, arrays, maps and strings; a library container is read with `d.At(i)` | `struct Grid impl IndexMut<int, []f64>`: `g[i][j]` goes through its `Index` and `IndexMut`. A deque or a `btree.Map` lists `LookupMut`, which refines `Lookup`, so `d[i]` is an option ([The standard traits](/book/11-traits/11-the-standard-traits/)) |
| `func Map[T, U any](s []T, f func(T) U) []U` | `func Map<T, U>(s []T, f func(T) U) []U` |
| `Map[int, string](xs, f)`, or inferred | `Map<int, string>(xs, f)`, or inferred: from the arguments, and then from the type the result is assigned to |
| `func (l List[E]) Apply[F any](f func(E) F) List[F]`, a generic method, which satisfies no interface method, since an interface method declares no type parameters | `func (l ref List<T>) Conv<U>(...)`, the same. A trait's required method declares none either, and a default method with its own cannot be called through a trait used as a type ([Generic traits](/book/11-traits/13-generic-traits/)) |
| `Pair[int, string]{a: 1, b: "x"}`: a composite literal names its type arguments | `Pair{a: 1, b: "x"}`: inferred from the fields |
