---
title: "8.3. Taking them apart"
description: "How to take an optional or a result apart with match, or with an if binding when only the present case matters."
---
`match` handles an optional and a result as the enums they are, and every case must be covered:

```snello ignore
match Parse(ref src) {
	Ok(e)  => fmt.Println(Eval(ref e)),
	Err(e) => fmt.Println("error:", e),
}

text := match os.ReadToString(ref path) {
	Ok(t)  => t,
	Err(e) => return Err(Unreadable(path, e)),  // path moves only on this path
}
```

When only the present case matters, an `if` binding is shorter. The block runs, with the pattern bound, when the optional holds a value. The `else`, if any, runs when it does not:

```snello ignore
if parent := t.nodes[id].parent {
	t.nodes[parent].children.RemoveValue(id)
}

if (k, v) := line.SplitOnce("=") {
	kv.Insert(k.Trim().Clone(), v.Trim().Clone())
}
```

The left side may be a name, a tuple of names, or a variant pattern. `if x := opt {` binds. `if x := f(); cond {`, with a `;`, is an initializer and a condition.
