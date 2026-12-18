---
title: "11.13. Generic traits"
description: "A trait may take type parameters: how a type implements an instance of it, how a bound names one, and what its defaults may do."
---
A trait may take type parameters, written as a type's are, and its methods use them. `trait Iterator<T>` asks for `Next() T?`, as the library's `iter.Iterator<T>` does ([Iterators](/book/31-iterators/)).

- **A type implements an instance**, `impl Iterator<int>`, and gets the methods with the argument in place.
- **A generic type may implement the trait over one of its own parameters**, `struct MapIter<I: Iterator<T>, T, U> impl Iterator<U>`.
- **A bound may name an instance**, `I: Iterator<T>`. A type argument satisfies it by implementing exactly that instance.
- **A default method may have type parameters of its own**, `Map<U>(f func(T) U)`. They are inferred at the call from its function argument, as a generic function's are. A required method may not have them, since the implementor's method has none to give it.
- **Inside the trait, `Iterator<T>` names the trait itself**, so a default may hand `Self` to a type bounded by it.

The [iterators example](https://github.com/snello-lang/snello/blob/main/examples/iterators/iterators.snello) in Snello's repository is built on this sample:

```snello
# package main
#
# import "fmt"
#
trait Iterator<T> {
	func (it mut Self) Next() T?
	func (it Self) Map<U>(f func(T) U) MapIter<Self, T, U> { return MapIter{inner: it, f: f} }
	func (it mut Self) Collect() []T {
		out := []T{}
		for { out.Push(it.Next() ?? break) }
		return out
	}
# 	func (it Self) Filter(pred func(ref T) bool) FilterIter<Self, T> { return FilterIter{inner: it, pred: pred} }
}
#
# struct MapIter<I: Iterator<T>, T, U> impl Iterator<U> {
# 	inner I
# 	f     func(T) U
# }
#
# func (m mut MapIter<I, T, U>) Next() U? {
# 	v := m.inner.Next() ?? return None
# 	return Some(m.f(v))
# }
#
# struct FilterIter<I: Iterator<T>, T> impl Iterator<T> {
# 	inner I
# 	pred  func(ref T) bool
# }
#
# func (f mut FilterIter<I, T>) Next() T? {
# 	for {
# 		v := f.inner.Next() ?? return None
# 		if f.pred(ref v) {
# 			return Some(v)
# 		}
# 	}
# }

struct Range impl Iterator<int> {
	cur int
	end int
}
#
# func (r mut Range) Next() int? {
# 	if r.cur >= r.end {
# 		return None
# 	}
# 	r.cur++
# 	return Some(r.cur - 1)
# }
#
# func plusTen(x int) int { return x + 10 }
#
# func main() {

evens := Range{0, 5}.Map(plusTen).Filter(func(x ref int) bool { return x % 2 == 0 }).Collect()   // [10 12 14]
# 	fmt.Println(evens)
# }
```

```text
[10 12 14]
```

Each instance of a generic trait is its own trait to the checker, made once per argument list. A type lists one instance of it, as a type has one `Mul`.

A default method of a generic trait compiles once per implementing type, with the trait's arguments and the method's own in place.
