---
title: "6.8. Returning a borrow"
description: "When a method or function may return a borrow with nothing written, and when its signature must say which parameter the borrow comes from."
---
A method may return a borrow into its receiver. The result lives as long as the receiver borrow does:

```snello ignore
func (s ref Stack) Peek() ref string? {
	n := s.head ?? return None
	return Some(ref n.value)
}
```

A function may do the same with its only borrowed parameter: `func Trim(s ref string) ref string`. With two borrowed parameters, the caller would not know which one the result is of, so the signature must say it:

```snello ignore
func Longest(a ref string, b ref string) ref string {    // ERROR "Longest returns a borrow but has two borrowed parameters"
```

[keep: a borrow used after the call](/book/06-borrows/09-keep-a-borrow-used-after-the-call/) shows how the signature says it.
