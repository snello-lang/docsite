---
title: "9.1. Slices"
description: "How to make a slice, index and sub-slice it, change it with its methods and the slices and sort packages, range over it and compare it."
---
A slice literal lists its elements. `make` builds one of a given length, filled with the element's zero value. For an element with no zero value, a pointer or a type with `Drop` ([Which types have a zero value](/book/18-no-empty-values/02-which-types-have-a-zero-value/)), `make([]T, 0, n)` reserves the room and `Push` fills it:

```snello title="make.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# func main() {
# 	cap := 2
xs := []int{3, 1, 2}
path := []string{}
buf := make([]int?, cap)
# 	fmt.Println(xs, path, buf)
# }
```

`len(xs)` is the number of elements, and `cap(xs)` the room before the next growth. `xs[i]` reads or writes an element. An index outside the slice stops the program with `index out of range [5] with length 3`.

## Sub-slices

`xs[lo:hi]` lends the elements from `lo` up to `hi`. The result is a borrow of the slice, with the type `ref []T`, or `mut []T` when `xs` was reached through a `mut`.

A view of a declared slice type has that type:

- A view of an `Ints` is a `ref Ints`, with the methods `Ints` declares: `(mut is[1:]).Bump()`.
- It passes where a `ref []int` is wanted, as `ref is` does.

A view of a declared string type is one too:

- `n[1:]` is a `ref Name`.
- It is compared with a literal as the value is: `n[1:3] == "ne"`.
- It is converted to read it as a string, `show(string(n[1:]))`, since `string` is itself a named type and the two do not pass for each other unwritten ([Moving](/book/05-ownership/02-moving/) covers conversions).

A sub-slice is a window on its slice's elements. A function given `mut xs[1:4]` may change, sort and reverse those elements, but their number is the slice's to change. So `Push`, `Pop`, `Insert`, `Remove`, `RemoveValue` and `Clear` on a sub-slice, or replacing it whole, stop the program before anything is changed: `Push on a sub-slice: it lends the elements of its slice and cannot change its length`. `cap` of a sub-slice is its length.

## Methods

Growing and shrinking are methods, since a slice owns its elements and the methods say what happens to them:

| Method | What it does |
|---|---|
| `xs.Push(v)` | Appends `v`, growing the slice when it is full |
| `xs.Pop()` | Removes and returns the last element, as `T?`: `None` when the slice is empty |
| `xs.Insert(i, v)` | Puts `v` at index `i`, moving the rest up |
| `xs.Remove(i)` | Removes and returns the element at `i` |
| `xs.RemoveValue(v)` | Removes the first element equal to `v`; reports whether one was found |
| `xs.Contains(v)` | Reports whether an element equals `v` |
| `xs.Index(v)` | The position of the first element equal to `v`, as `int?`: `None` when there is none |
| `xs.First()`, `xs.Last()` | The first or last element as a borrow, `ref T?`: `None` when the slice is empty |
| `xs.Extend(ys)` | Appends a clone of every element of `ys`, growing the slice once; a `Clone` the element's type writes runs for each |
| `xs.Copy(src)` | Copies the elements of `src` to the start of `xs`, as many as the shorter of the two holds, and returns how many; the length is kept, and the elements must be `Copy` |
| `xs.CopyWithin(lo, hi)` | Moves `xs[lo:hi]` to the start of `xs`, the ranges possibly overlapping; the length is kept, a range `xs[lo:hi]` could not take panics, and the elements must be `Copy` |
| `xs.Grow(n)` | Makes room for `n` more elements in at most one allocation and keeps the length; an `n` of zero or less does nothing, and one no memory could hold panics |
| `xs.Truncate(n)` | Drops the elements from `n` on and keeps the room; an `n` past the end changes nothing, and zero or less empties the slice |
| `xs.Clear()` | Removes every element and keeps the room |
| `xs.Swap(i, j)` | Exchanges the elements at `i` and `j`, moving each into the other's place |
| `xs.Reverse()` | Reverses the elements in place |
| `xs.Sort()`, `xs.SortBy(less)` | Sort in place, keeping equal elements in their order; `Sort` orders numbers and strings, `SortBy` takes the ordering as a function |
| `xs.Clone()` | A new slice holding a copy of every element |

The `slices` package adds what these do not. They are functions over a slice lent, `ref xs`, or lent for changing, `mut xs`, since a method on `[]T` is the language's:

| Function | What it does |
|---|---|
| `slices.IndexBy(ref xs, f)`, `slices.ContainsBy(ref xs, f)` | The position of the first element `f` says yes to, as `int?`, and whether there is one |
| `slices.Min(ref xs)`, `slices.Max(ref xs)` | The least and the greatest element by `Cmp`, as `ref T?` |
| `slices.Equal(ref xs, ref ys)` | Whether two slices hold the same elements in the same order |
| `slices.Retain(mut xs, predicate)` | Drops the elements `predicate` refuses, in place, keeping the order |
| `slices.Dedup(mut xs)` | Drops each element equal to the one before it, so a sorted slice holds each value once |
| `slices.Fill(mut xs, ref v)` | Sets every element to a clone of `v` |
| `slices.Concat(ref a, ref b, ...)`, `slices.Repeat(ref xs, n)` | A new slice of clones of the elements, joined, or repeated `n` times; `Repeat` gives `([]T)?`, `None` for a negative `n` or one no memory could hold |
| `slices.Chunks(ref xs, n)`, `slices.Windows(ref xs, n)` | Walks over the slice in pieces of `n`, and over every run of `n` neighbours, each piece lent |
| `slices.EachChunk(mut xs, n, f)` | Gives `f` each piece of `n` lent for changing, since a walk cannot lend for changing |

The `sort` package orders and searches:

- `sort.Sort(mut xs)` and `sort.SortBy(mut xs, less)`;
- `sort.Search(ref xs, ref x)` on a sorted slice, and `sort.SearchBy(ref xs, cmp)` with the order as a function;
- `sort.IsSorted`.

`Push`, `Pop`, `Insert`, `Remove`, `RemoveValue`, `Clear`, `Swap`, `Reverse`, `Sort`, `Extend`, `Copy`, `CopyWithin`, `Grow` and `Truncate` change the slice. They need it owned or lent with `mut`; through a `ref` they are an error.

`Swap` is how an algorithm moves elements it does not own a copy of. Go's `xs[i], xs[j] = xs[j], xs[i]` would move each element out of the slice, which is refused for a type that is not `Copy`: `xs[j] cannot leave the slice it is in`.

A tree kept in a slice of nodes uses most of them:

```snello title="tree.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# type NodeID int
#
# struct Node {
# 	value string
# 	parent NodeID?
# 	children []NodeID
# 	live bool
# }
#
# struct Tree {
# 	nodes []Node
# }
#
# func main() {
# 	t := Tree{nodes: []Node{Node{value: "root".Clone(), parent: None, children: []NodeID{}, live: true}}}
# 	value := "leaf".Clone()
# 	parent := NodeID(0)
# 	id := NodeID(1)
# 	path := []NodeID{id, parent}
t.nodes.Push(Node{value: value, parent: Some(parent), children: []NodeID{}, live: true})
t.nodes[parent].children.Push(id)
children := t.nodes[id].children.Clone()
t.nodes[parent].children.RemoveValue(id)
path.Reverse()
# 	fmt.Println(len(t.nodes), children, t.nodes[parent].children, path)
# }
```

## Ranging over a slice

The range form of `for` walks a slice:

- `for i, x := range xs` gives the index and the element;
- `for _, x := range xs` only the element;
- `for i := range xs` only the index.

The element is lent, not copied, when the slice is reached through a borrow. So through a `mut`, the loop can change it in place:

```snello title="bump.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# struct Bag {
# 	items []int
# }
#
func (b mut Bag) bump() {
	for _, v := range b.items {
		*v += 1
	}
}
#
# func main() {
# 	b := Bag{items: []int{1, 2}}
# 	b.bump()
# 	fmt.Println(b.items)
# }
```

Ranging over an owned slice by value moves each element out, as [Moving out of a container](/book/05-ownership/05-moving-out-of-a-container/) describes. That is how `wordfreq`, in [A program](/book/03-basics/01-a-program/), turns a map into a list.

## Comparing

Two slices do not compare with `==`: equality of a list is a question with more than one answer. `slices.Equal(ref xs, ref ys)` gives the usual one, element by element.

Elements compare, and some methods ask a property of the element type:

| Methods | The element must be |
|---|---|
| `Contains`, `RemoveValue`, `Index` | `Eq`; or a slice of such elements, compared element by element; or a borrow of one, as the pieces `Split` gives are |
| `Sort` | `Ord` |
| `Extend`, `Clone` | `Clone` |
| `Copy`, `CopyWithin` | `Copy` |

The compiler says so at the call: `Contains needs the elements to be Eq: Point is not`.

## A slice of bytes

A `[]byte` has the string's text methods of its own ([Text in a `[]byte`](/book/19-text/07-text-in-a-byte/)):

- `b.Equal(o)` compares the bytes of two.
- `b.Find(sub)` and `b.FindLast(sub)` give the offset of a run of bytes, `int?`, by the search `s.Index` makes.
- `Count`, `HasPrefix`, `HasSuffix`, the trims, `ToUpper`, `ToLower`, `Fields`, `Lines`, `Split`, `SplitN` and `SplitOnce` work on the bytes as on a string.
- `b.Index(c)` and `b.Contains(c)` find one byte, as they find one element of any slice.
