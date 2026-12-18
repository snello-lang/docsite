---
title: "49.1. Vectors"
description: "A Vector<T, N> holds N lanes of the number type T, and the lanes fill one register, 128 bits, or half of one, 64 bits:"
---
A `Vector<T, N>` holds `N` lanes of the number type `T`, and the lanes fill one register, 128 bits, or half of one, 64 bits:

| Lanes | 128 bits | 64 bits |
|---|---|---|
| 8-bit | `Vector<u8, 16>`, `Vector<i8, 16>` | `Vector<u8, 8>`, `Vector<i8, 8>` |
| 16-bit | `Vector<u16, 8>`, `Vector<i16, 8>` | `Vector<u16, 4>`, `Vector<i16, 4>` |
| 32-bit | `Vector<u32, 4>`, `Vector<i32, 4>`, `Vector<f32, 4>` | `Vector<u32, 2>`, `Vector<i32, 2>`, `Vector<f32, 2>` |
| 64-bit | `Vector<u64, 2>`, `Vector<i64, 2>`, `Vector<f64, 2>` | `Vector<u64, 1>`, `Vector<i64, 1>`, `Vector<f64, 1>` |

Any other pair is refused where the program is compiled, with the pairs that would do: `Vector<u8, 4>` fills 32 bits, and the compiler says to use 16 or 8 lanes of `u8`. A vector is a `Copy` value of 16 or 8 bytes. It is passed, returned and stored as cheaply as a number is, and it never allocates.

A vector goes wherever a number goes: a variable, a parameter, a field of a struct, an element of a tuple, an array, a slice or a map, the value of an option, a variable a closure uses. One place is closed to a vector of 128 bits: it is aligned to its 16 bytes, and the value and the error of a `Result` and the fields of an enum's variant are kept in words, so `Result<simd.Vector<u8, 16>, Error>` is refused where the program is compiled, and the message says why. A task's handle holds its function's result in a `Result` too, so a function spawned for its handle cannot return a vector of 128 bits either. Return an option, a struct or a tuple that holds the vector there. A half vector, one word, goes there too.

Because the type is generic over its lanes, a function can be written once for every shape, and `N`, a length parameter (chapter 48), is a number the function can use:

```snello ignore
func count<T: Copy + Add, N: int>(values ref []T, wanted T) int {
	needle := simd.Vector<T, N>.Splat(wanted)
	total := 0
	for at := 0; at+N <= len(values); at += N {
		block := simd.Vector<T, N>.Load(values, at) ?? break
		total += block.Equal(needle).Count()
	}

	return total
}
```
