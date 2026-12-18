---
title: "13.7. When to reach for something else"
description: "When a value outlives any one container or has several owners, rc.Rc<T> and rc.Weak<T> are the other shape for linked data."
---
An arena is the recommended shape for linked data, not the only one. A value that must outlive any one container, or be shared by several owners, is a job for `rc.Rc<T>` and `rc.Weak<T>` ([rc](/book/14-standard-library/11-rc/)). They:

- cost a count per value;
- lend the value for changing only to a handle that is alone;
- are not sent across tasks.

The [tree example](https://github.com/snello-lang/snello/tree/main/examples/tree) in Snello's repository holds the same tree written three ways: Go's pointers, a slice by hand, and the library arena.
