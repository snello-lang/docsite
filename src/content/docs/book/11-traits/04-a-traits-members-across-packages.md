---
title: "11.4. A trait's members across packages"
description: "A trait member whose name is not exported belongs to the trait's package: what another package cannot read, call, implement or override."
---
A trait may declare a member whose name is not exported: a field, a required method or a default. Such a member belongs to the trait's package.

## Reading and calling

Another package cannot read the field or call the method by any road:

- not on a type of its own that implements the trait and holds the field or inherits the default;
- not through a value of the trait;
- not through a type parameter the trait bounds;
- not through `super`.

`x.tag` and `m.hidden()` are refused with `tag of Mine is not exported`, as a struct's unexported field is. The trait's own package names them through any of these.

## Standing in for a member

Nor can another package stand in for such a member.

**A required method.** A type of another package cannot implement a trait that requires a method not exported, since its package could not name the method: `Mine cannot implement Want: Want requires want, which is not exported, so only lib's traits and types answer it`. A default of the program's own, or of a third package, does not answer it either.

A trait like that is sealed: its package alone implements it. The exception is a default of that name that the package itself gives, in a trait refining it or in any other trait of its own. A type listing both then has its answer from the package. So a required method that is not exported, answered by a default of the same package, leaves the trait open to every package.

**A default.** A type of another package that inherits a default not exported cannot override it with a method of the same name: `Mine.secret would override Sealed.secret, which is not exported, so only lib's types override it`. So the trait's own code, which calls the default, always runs the trait's.

**A refining trait.** A trait of another package that refines it cannot stand in either, with a method for a method or a field for a field. `trait Mine2: lib.Sealed` declaring `secret` is refused with `Mine2.secret would stand for Sealed.secret, which is not exported, so only lib's traits and types declare it`.

**The other way round.** An unexported default does not answer a requirement of another package that happens to share its name: `Mine cannot implement Need: Need requires secret, and the one Mine inherits is Sealed's, which is not exported, so it answers only lib's traits`.

## Two defaults of one name

One case follows from this. A type may inherit a default another package keeps unexported and, from another trait, a default of the same name. It has no way to choose between them, since the way out, a method of its own, is closed: `Mine cannot implement both Other and Sealed: each gives it a default secret, and lib's are not exported, so Mine cannot declare its own to choose`.

For the same reason, a package that adds a default not exported to a trait it exports breaks a type of another package that has a method of that name.
