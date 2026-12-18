---
title: "51.1. A Box holds a key"
description: "secret.New<T, N>() gives a Box of N integers of type T, all zero, to be filled where it lies."
---
`secret.New<T, N>()` gives a `Box` of `N` integers of type `T`, all zero, to be filled where it lies. `Expose` lends them to be read and `ExposeMut` to be written.

- **It is wiped as it is dropped:** at the end of its scope, on an early return, and when its task is cancelled or fails. There is nothing to remember.
- **There is only ever one copy.** Moving a `Box`, into a struct, a slice or another task, moves a pointer and leaves the key where it is. Its length is fixed, so it never grows into a new block and leaves the old one behind.
- **It does not leak by accident.** It has no `Clone` and no `==`, and prints as `secret.Box`. Two are compared with `subtle.EqualBytes`.

Fill a `Box` in place, as above. A key read into a slice first and then copied leaves the slice's copy to be wiped as well.
