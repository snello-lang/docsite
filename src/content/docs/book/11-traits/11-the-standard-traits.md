---
title: "11.11. The standard traits"
description: "The traits the language provides, Copy, Clone, Eq, Ord, Hash, Drop, Error and the operator and index traits, and how a type gets them."
---
Some traits come with the language. You list them after `impl` or use them as bounds without declaring them:

- `Copy`, `Clone`, `Eq`, `Ord`, `Hash`, `Drop` and `Error`;
- the operator traits `Add`, `Sub`, `Mul`, `Div`, `Rem` and `Neg`;
- the index traits `Index`, `IndexMut`, `Lookup` and `LookupMut`.

The first seven, with `NoCopy`, `Reflect` and `Opaque`, ask for these methods:

| Trait | Method | What it gives |
|---|---|---|
| `Copy` | none | the value copies instead of moving ([Copy types](/book/05-ownership/03-copy-types/)) |
| `NoCopy` | none | the value always moves, even when it is made only of numbers ([A value that is never copied](/book/27-writing-snello/09-a-value-that-is-never-copied/)) |
| `Clone` | `func (s ref Self) Clone() Self` | an owned copy, asked for by name |
| `Eq` | `func (s ref Self) Eq(o ref Self) bool` | `==` and `!=` |
| `Ord`, refining `Eq` | `func (s ref Self) Cmp(o ref Self) Ordering` | `Less`, `Equal` or `Greater` |
| `Hash`, refining `Eq` | `func (s ref Self) Hash() u64` | use as a map key |
| `Drop` | `func (s mut Self) Drop()` | code that runs when the value dies ([Dropping](/book/05-ownership/07-dropping/)) |
| `Error` | `func (s ref Self) Error() string`, `func (s ref Self) Source() Error?` | the message of an error value and the error it wraps; both derived when not written ([The Error trait](/book/17-errors/01-the-error-trait/)) |
| `Reflect` | none | every field and variant open to reflection from any package, and the value built from them ([Reflection at compile time](/book/24-reflection/)) |
| `Opaque` | none | a struct only its own package makes, so that a value proves a check was made ([A value only your package makes](/book/27-writing-snello/08-a-value-only-your-package-makes/)) |

`Ordering` is a predeclared enum with the three cases named above. Every number and string has `Cmp`: `a.Cmp(b)` on two `int` values, `s.Cmp(t)` on two `ref string`.

## Which types have them

The predeclared types implement these traits by their structure:

- Every number is `Copy`, `Clone`, `Eq` and `Ord`, and every integer is `Hash`.
- A string is all of those but `Copy`.
- A `ref` is `Eq` and `Hash` when what it borrows is.
- A tuple, an array, an option, a slice or a map is what its parts are. So `(int, string)` is `Eq` and `Hash`, and `[]int` is `Clone` but not `Eq`.
- An enum whose payloads are comparable is `Eq` and `Hash` without saying so, since `==` on an enum is allowed.

## Deriving a struct's methods

A struct implements a standard trait only by listing it, and then in one of two ways:

- It writes the method.
- It lists the trait and writes nothing, and the compiler derives the method from the fields. `Eq` compares them one by one, `Cmp` orders by the first field that differs, `Hash` combines their hashes, and `Clone` clones each.

Derivation needs every field to implement the trait. The first field that does not is reported with its type:

```snello compile_fail title="derive.snello"
# package main
#
struct Pt impl Copy, Eq, Ord { x, y int }           // Eq and Cmp derived; Copy checked
struct Bag impl Eq { items []int }                    // ERROR "Bag does not implement Eq: field items has type []int, which is not Eq"
#
# func main() {}
```

- **`Copy`** is the same check with no method to derive. A type listing it must have only `Copy` fields and no `Drop` method, and is refused at the field or the method otherwise. A struct or enum of `Copy` fields is `Copy` whether or not it says so, unless it lists `NoCopy`, as [Copy types](/book/05-ownership/03-copy-types/) describes. So the listing is a promise the compiler keeps for you.
- **`Ord` and `Hash`** refine `Eq`. Listing either derives `Eq` as well, or checks the `Eq` you wrote beside your `Cmp` or `Hash`.
- **`Eq` and `Hash` go together.** A type that writes one of them must write the other, since a map needs equal values to hash alike. The compiler can promise that only for the pair it derives.

A bound admits exactly the types that implement its trait. `T: Copy` admits the types whose values copy, so `Copied<string>` is refused with `string does not implement Copy`. The same holds for the others: `T: Ord` admits numbers, strings and the types listing `Ord`.

## Map keys

A map key must be `Eq` and `Hash`:

- Integers, strings, booleans, enums and tuples of those are.
- `f32` and `f64` are not, since a NaN equals nothing and a key that is one could never be found again: `f64 cannot be a map key: it does not implement Hash`.
- A struct is when it lists `Hash`.
- A slice, a map or a trait value is not. `map[Shape]int` is refused with `Shape cannot be a map key: it does not implement Hash`.

## How the methods are used

- **A type declared over a predeclared one**, `type ID int`, is what that type is, `Ord` and `Clone` included. It lists any other trait it implements after the type: `type Duration i64 impl fmt.Stringer` writes a `String` method and prints through it.
- **A written method is called.** `==` on a struct that wrote `Eq` calls it. A map with such a key hashes and compares through the `Hash` and `Eq` it wrote.
- **A derived method is written from the fields.** A derived `Clone` of a struct clones each field, calling the `Clone` a field's type wrote. A derived `Cmp` of an enum orders the variants as declared and then their payloads.
- **Numbers, strings and `bool` have the methods by name.** They have `Eq`, `Hash` and `Clone` as well as `Cmp`, so a generic body bounded by one of those traits runs over them. A `Largest<T: Ord + Clone>` finds the largest `int`, `Pt` or `Grade`.

A value whose type implements `Error` prints as its message. `fmt.Println("error:", e)` writes what `e.Error()` returns, and an `Err(e)` prints the message in quotes as it would a string. `io.Error` is one such type ([io and os](/book/14-standard-library/03-io-and-os/)).

## The operator traits

The operator traits give a type the arithmetic operators. Each has one method, taking both operands by value and returning `Self`:

| Trait | Method | Gives |
|---|---|---|
| `Add` | `func (a Self) Add(o Self) Self` | `+` |
| `Sub`, `Mul`, `Div`, `Rem` | the same, named for the trait | `-`, `*`, `/`, `%` |
| `Neg` | `func (a Self) Neg() Self` | the unary `-` |

The right operand has the type of the left unless the trait is listed with an argument. `Mul<f64>` asks for `func (a Self) Mul(k f64) Self`, so a vector scales by a number.

- `Mul` alone means `Mul<Self>`, and the two spellings are one trait. A `Vec2` listing `Mul` satisfies a bound `T: Mul<Vec2>`. One listing `Mul<f64>` does not satisfy `T: Mul`, since that method takes a `Vec2`.
- The argument may be a type parameter of the declaration, `struct P<T: Mul> impl Mul<T>`, or of the bound, `Own<T: Mul<T>>`.
- A type has one `Mul`, so it lists `Mul` or `Mul<f64>`, not both.

```snello title="vec2.snello"
# package main
#
# import "fmt"
#
struct Vec2 impl Copy, Eq, Add, Sub, Mul<f64>, Neg {
	x, y f64
}

func (a Vec2) Add(b Vec2) Vec2 { return Vec2{x: a.x + b.x, y: a.y + b.y} }
# func (a Vec2) Sub(b Vec2) Vec2 { return Vec2{x: a.x - b.x, y: a.y - b.y} }
func (a Vec2) Mul(k f64) Vec2  { return Vec2{x: a.x * k, y: a.y * k} }
func (a Vec2) Neg() Vec2       { return Vec2{x: -a.x, y: -a.y} }
#
# func main() {
# 	a := Vec2{x: 1, y: 2}
# 	b := Vec2{x: 3, y: 4}

c := a + b
fmt.Println(c, c - a == b, a * 2.0, -a)              // {4 6} true {2 4} {-1 -2}
# }
```

```text
{4 6} true {2 4} {-1 -2}
```

Each trait in the list stands alone: `Add` gives `+` and nothing more. `Vec2` lists `Copy` so that `a + b` leaves `a` and `b` usable, and `Eq` so that `==` is defined. Without `Copy`, the operands move.

`a + b` is `a.Add(b)`, and the compiler writes it as that direct call. So an operator follows the rules of a call:

- **The operands move** into the method unless their type is `Copy`, as a value receiver and a by-value argument always do. A `Money` that owns its currency string is consumed by `wallet + tip`.
- **A borrow of such a value cannot be an operand**, as it could not be a value receiver: `a is borrowed, so it cannot be given away`.
- **The right operand must have the type the method asks for**, and a literal takes it, so `v * 2` scales by `2.0`. `v * w` on a `Vec2` that lists `Mul<f64>` is refused with `the right operand of * is an f64, and w is a Vec2`.
- **The left operand is taken first.** So `a + a` on a value that moves is a use after a move, as `a.Add(a)` is.
- **Compound assignment follows.** `v += w` is `v = v + w`, and `vs[0] *= 2` is `vs[0] = vs[0] * 2`. The old value goes into the method and the result comes back to the place.

Numbers have every operator with their own type on the right, and strings have `+`, so a bound admits them. `Sum<T: Add + Copy>` runs over a `[]int` and a `[]Vec2` alike. `T: Mul<f64>` admits `f64` and `Vec2` but not `int`.

`==` is not an operator trait; it is `Eq`. `<` has no trait, since an ordering is asked for by name, `a.Cmp(b)`.

## The index traits

The index traits give a struct or an enum the index expression a slice has, `c[k]`, in one of two forms:

- **A place.** A container whose every key has an element, a matrix over a slice of rows, lists `Index<K, V>` and `IndexMut<K, V>`. Then `c[k]` is the element, a place as a slice's element is.
- **An option.** A container whose key may have no element, a deque past its end or a map without the key, lists `Lookup<K, V>` and `LookupMut<K, V>`. Then `c[k]` is an option, read as one.

`K` is the key's type and `V` the element's, both written:

| Trait | Method | `c[k]` is |
|---|---|---|
| `Index<K, V>` | `func (c ref Self) Index(k K) ref V` | the element, read |
| `IndexMut<K, V>`, refining `Index` | `func (c mut Self) IndexMut(k K) mut V` | the element, changed or lent `mut` |
| `Lookup<K, V>` | `func (c ref Self) Get(k K) ref V?` | an option of the element |
| `LookupMut<K, V>`, refining `Lookup` | `func (c mut Self) GetMut(k K) mut V?` | `mut c[k]`, an option of the element lent `mut` |

```snello title="grid.snello"
# package main
#
# import (
# 	"deque"
# 	"fmt"
# )
#
struct Grid impl IndexMut<int, []f64> { rows [][]f64 }

func (g ref Grid) Index(i int) ref []f64 { return ref g.rows[i] }
func (g mut Grid) IndexMut(i int) mut []f64 { return mut g.rows[i] }
#
# func main() {
# 	g := Grid{rows: [][]f64{{0, 0}, {0, 0}}}

g[0][1] = 2.5                  // *g.IndexMut(0), then the slice's element
g[1][0] += g[0][1]             // g[0] read through Index
fmt.Println(len(g[0]))

d := deque.New<int>()
d.PushBack(7)
fmt.Println(d[0] ?? -1, d[3] ?? -1)   // 7 -1
if v := mut d[0] { *v += 1 }          // d.GetMut(0)
# }
```

```text
2
7 -1
```

`c[k]` is a call the compiler writes, and it is checked as the call is:

- **The borrow of `c` it makes lives as long as the element it lends.** So `first := ref g[0]` followed by `g[1] = row` is refused, as two borrows of `g` are.
- **An element that is not `Copy` is lent, never moved out:** `g[0] is borrowed, so it cannot be given away`.
- **A use that changes the element goes through `IndexMut`:** an assignment, `op=`, `++`, a `mut` method called on it, or `mut g[0]`. Every other use goes through `Index`. A type that lists `Index` alone is refused at a change: `cannot assign to r[0]: Row implements Index and not IndexMut`.
- **The option form is no place.** `d[0] = 1` is refused with `cannot assign to d[0]: deque.Deque<int> lends an option; write if v := mut d[0] { *v = x }`. So a `btree.Map` is indexed and not assigned as a built-in map is, and `Insert` adds a key.

`g[i] = v` evaluates `i`, then `v`, then calls `IndexMut`. `g[i] op= v` calls it once, after both, with the operator applied through the borrow it gives.

A type is indexed one way: `Grid lists Index and Lookup: a type is indexed as a place or as an option, not both`. Only a struct or an enum lists an index trait, since an array, a slice, a map and a string have their own index.

A generic function bounded by one indexes its parameter, `func fill<C: IndexMut<int, []f64>>(c mut C)`.

The standard library's `deque.Deque<T>`, `btree.Map<K, V>` and `arena.Arena<T>` list the option form over the `Get` and `GetMut` they have. The [matrix example](https://github.com/snello-lang/snello/blob/main/examples/matrix/matrix.snello) multiplies two `Grid`s through `m[i][j]`.
