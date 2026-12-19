---
title: "15. Binding C"
description: "How a package of your own reaches C: functions C defines, the values that cross, handles, system libraries and C for one system."
---
A C library already exists for much a program may need: a database's client, a codec, a vendor's interface to a device. A program of yours can reach one through a package of its own, a thin layer over the C. Libraries written for others are not built this way: the standard library and every library of `x` bind no C, and what such a library needs of the system becomes part of the standard library, as [A library binds no C](/book/15-binding-c/08-a-library-binds-no-c/) explains.

This chapter shows how a package of your own reaches C. It declares a function C defines, passes values to it and gets them back, holds what C hands it, and tells the build which system library C needs. It also shows C that differs between systems, what the C side must keep to, and how to check a package on its own.

The [bound example](https://github.com/snello-lang/snello/tree/main/examples/bound) in Snello's repository holds every form this chapter shows.

The reasoning behind binding C is in the design note [Packages and modules](https://github.com/snello-lang/snello/blob/main/_docs/design/08-packages.md#6-a-packages-c).
