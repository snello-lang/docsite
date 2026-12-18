---
title: "B.10. Chapter 12: Generics"
description: "Chapter 12: Generics, a section of Appendix B. Snello for Go programmers."
---
| In Go | In Snello |
|---|---|
| `type List[T any] struct { items []T }` | `struct List<T> { items []T }`: angle brackets, and no bound means no constraint |
| `List[int]{}` | `List<int>{}` |
| `func (l *List[T]) Push(v T)` | `func (l mut List<T>) Push(v T)` |
| `func (l List[int]) Sum()` declares a type parameter named `int` | Refused: a receiver argument must be a fresh name |
| A `T` value copies, whatever `T` is | A `T` value moves, unless the parameter is bounded `T: Copy` |
| `[T comparable]`, `[T cmp.Ordered]` | `<T: Eq>`, `<T: Ord>`: traits as bounds (chapter 11) |
| Operators only on the built-in types | `struct Vec2 impl Add, Mul<f64>` with `Add` and `Mul` methods: `a + b` is `a.Add(b)`, a direct call (chapter 11) |
| `c[k]` only on slices, arrays, maps and strings; a library container is read `d.At(i)` | `struct Grid impl IndexMut<int, []f64>`: `g[i][j]` through its `Index` and `IndexMut`; a deque or a `btree.Map` lists `Lookup`, so `d[i]` is an option (chapter 11) |
| `func Map[T, U any](s []T, f func(T) U) []U` | `func Map<T, U>(s []T, f func(T) U) []U` |
| `Map[int, string](xs, f)`, or inferred | `Map<int, string>(xs, f)`, or inferred, from the arguments and then from the type the result is assigned to |
| `func (l List[E]) Apply[F any](f func(E) F) List[F]`, a generic method, which satisfies no interface method, since an interface method declares no type parameters | `func (l ref List<T>) Conv<U>(...)` the same; a trait's required method declares none either, and a default with its own cannot be called through a trait used as a type (chapter 11) |
| `Pair[int, string]{a: 1, b: "x"}`: a composite literal names its arguments | `Pair{a: 1, b: "x"}`: inferred from the fields |
