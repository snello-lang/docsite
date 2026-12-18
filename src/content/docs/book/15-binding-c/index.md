---
title: "15. Binding C"
description: "How a package of your own reaches C: functions C defines, the values that cross, handles, system libraries and C for one system."
---
The standard library is small on purpose. What it leaves out is written as libraries outside the compiler, on [packages](/book/02-getting-started/08-packages/). Many such libraries are not written from scratch. A database, a compression format or a cryptographic suite already exists as a C library on every system, and the library a Snello program wants is a thin layer over it.

This chapter shows how a package of your own reaches C. It declares a function C defines, passes values to it and gets them back, holds what C hands it, and tells the build which system library C needs. It also shows C that differs between systems, what the C side must keep to, and how to check a package on its own.

The [bound example](https://github.com/snello-lang/snello/tree/main/examples/bound) in Snello's repository holds every form this chapter shows.

The reasoning behind binding C is in the design note [Packages and modules](https://github.com/snello-lang/snello/blob/main/_docs/design/08-packages.md#6-a-packages-c).
