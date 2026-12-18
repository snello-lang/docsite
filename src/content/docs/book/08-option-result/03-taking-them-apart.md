---
title: "8.3. Taking them apart"
description: "How to take an optional or a result apart with match, or with an if binding when only the present case matters."
---
`match` handles an optional and a result as the enums they are, and every case must be covered:

```snello no_run title="match.snello"
# package main
#
# import (
# 	"fmt"
# 	"io"
# 	"os"
# )
#
# struct Expr {
# 	value int
# }
#
# func Parse(src ref string) Result<Expr, string> {
# 	if src.Len() == 0 {
# 		return Err("empty")
# 	}
# 	return Ok(Expr{value: src.Len()})
# }
#
# func Eval(e ref Expr) int {
# 	return e.value
# }
#
# enum LoadError {
# 	Unreadable(path string, cause io.Error)
# }
#
# func load(src string, path string) Result<string, LoadError> {
match Parse(ref src) {
	Ok(e)  => fmt.Println(Eval(ref e)),
	Err(e) => fmt.Println("error:", e),
}

text := match os.ReadToString(ref path) {
	Ok(t)  => t,
	Err(e) => return Err(Unreadable(path, e)),  // path moves only on this path
}
# 	return Ok(text)
# }
#
# func main() {
# 	fmt.Println(load("1 + 2".Clone(), "input.txt".Clone()))
# }
```

When only the present case matters, an `if` binding is shorter. The block runs, with the pattern bound, when the optional holds a value. The `else`, if any, runs when it does not:

```snello title="iflet.snello"
# package main
#
# import (
# 	"fmt"
# )
#
# struct Node {
# 	parent int?
# 	children []int
# }
#
# struct Tree {
# 	nodes []Node
# }
#
# func main() {
# 	t := Tree{nodes: []Node{Node{parent: None, children: []int{1}}, Node{parent: Some(0), children: []int{}}}}
# 	id := 1
# 	line := "name = Ada".Clone()
# 	kv := map[string]string{}
if parent := t.nodes[id].parent {
	t.nodes[parent].children.RemoveValue(id)
}

if (k, v) := line.SplitOnce("=") {
	kv.Insert(k.Trim().Clone(), v.Trim().Clone())
}
# 	fmt.Println(t.nodes[0].children, kv)
# }
```

The left side may be a name, a tuple of names, or a variant pattern. `if x := opt {` binds. `if x := f(); cond {`, with a `;`, is an initializer and a condition.
