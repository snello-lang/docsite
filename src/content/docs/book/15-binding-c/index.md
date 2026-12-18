---
title: "15. Binding C"
description: "examples/bound/ runs every form below, as a release and a debug build."
---
[`examples/bound/`](https://github.com/snello-lang/snello/tree/main/examples/bound) runs every form below, as a release and a debug build.

The standard library is small on purpose, and what it leaves out is written as libraries outside the compiler, on the packages of chapter 2. Many such libraries are not written from scratch: a database, a compression format or a cryptographic suite already exists as a C library on every system, and the library a Snello program wants is a thin layer over it. This chapter is how a package of your own reaches C: declares a function C defines, passes values to it and gets them back, holds what C hands it, and tells the build which system library C needs.
