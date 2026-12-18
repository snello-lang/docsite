---
title: "39. How the compiler works"
description: "snello is one program, written in Go, and it carries inside it everything a build needs but the system's compilers, clang and the C compiler: the standard…"
---
`snello` is one program, written in Go, and it carries inside it everything a build needs but the system's compilers, clang and the C compiler: the standard library's source and the C runtime every program links against. A build is a short sequence of steps, each a package of the compiler, and this chapter walks them in order: what each takes, what it decides and what it hands on. The design notes under [Design notes](https://github.com/snello-lang/snello/tree/main/_docs/design) hold the reasons behind each decision; this chapter is the map.
