---
title: "19.7. Text in a []byte"
description: "A []byte has the string's text methods, so a parser can search, trim and split bytes it read without making a string of them."
---
A parser often has bytes it has not made a string of, read from a file or a socket. The string's text methods are methods of `[]byte` too, each by the same algorithm over the bytes read as UTF-8:

| Methods | What they do |
|---|---|
| `Find`, `FindLast` | give the offset of a run of bytes, as `int?` |
| `Count`, `HasPrefix`, `HasSuffix` | ask |
| `Trim`, `TrimSpace`, `TrimPrefix`, `TrimSuffix` | lend a view of the slice |
| `ToUpper`, `ToLower` | make a new slice |
| `Fields`, `Lines`, `Split`, `SplitN`, `SplitOnce` | lend views |

So a parser cuts its input up with no string between:

```snello ignore
line := []byte("  key = value  ")
if (k, v) := line.Trim().SplitOnce([]byte(" = ")) {
	fmt.Println(string(k), string(v))   // key value
}
for _, field := range line.Fields() { ... } // key, =, value
```

`Index` and `Contains` on a `[]byte` stay the slice's, of one byte, which is why the search for a run is `Find`. `line.Index(ref '=')` and `line.Find([]byte("="))` give the same offset.

A view a method lends borrows the slice, so the slice cannot change while the view is held, as a view of a string cannot. `b.Text()` lends the bytes themselves as a `ref string`, with no copy, under the same borrow: a `Push` while the text is used is refused.
