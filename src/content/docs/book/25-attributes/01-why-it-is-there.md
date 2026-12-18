---
title: "25.1. Why it is there"
description: "Why Snello has attributes: data a reflecting function needs about a type, written on the type, typed and checked by the compiler."
---
A function that works on any type, field by field, needs to be told more than the type says: the name a field takes in a file, that one field is secret, that a number has bounds.

Without attributes, that is said in a second place. Either it is a table the function reads, which drifts from the type, or it is code written by hand for each type, which reflection was meant to replace.

Other languages say it in these ways:

- **Go writes it in a struct tag**, `json:"port,omitempty"`. This is a string the compiler does not check: a misspelt option, `omitemtpy`, is passed over in silence, and every library parses the string again when the program runs.
- **Rust writes it in an attribute**, `#[serde(rename = "port")]`. The derive macro checks it, outside the type checker, with names that are only strings to the language.
- **Java and C# write it in an annotation**, typed as here, and read by reflection when the program runs.

Snello's attributes are values of types the program or a library declares:

- a misspelt attribute is an unknown name;
- a wrong argument is a type error;
- the attributes a library takes are documented where it declares them.

They are read when the program is compiled, as the rest of reflection is.
