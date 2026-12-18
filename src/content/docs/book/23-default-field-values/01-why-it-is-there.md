---
title: "23.1. Why it is there"
description: "A struct of settings is how a function takes many options, and every caller sets only the few it cares about."
---
A struct of settings is how a function takes many options, and every caller sets only the few it cares about. In Go the fields left out are zero, and zero has to mean "not set", which breaks down as soon as zero is also a setting someone wants. Default field values let the type say what a field left out holds, and remove the bugs that come with the zero:

- **Zero stays a value of its own.** In Go, does `Timeout: 0` mean no timeout, or the default? The package has to pick one and every caller has to know which. With `timeout int = 30`, a literal that leaves it out gets 30, and one that writes `timeout: 0` gets 0.
- **No fallbacks scattered through the code.** The Go pattern `if o.Port == 0 { port = 8080 }` is written wherever the setting is read, is easily forgotten in one of those places, and can disagree with itself. The default is written once, on the field.
- **A new field reaches every caller safely.** A field added to a settings struct gets its default at every existing call site, not a silent zero that may switch something off.
- **Settings are named.** `Open(path, true, false, true)` compiles just as well with two booleans swapped, and opens the file wrong. `os.OpenOptions{Write: true, Create: true}` names each setting, and any can be left out, in any order, with no overloads, default parameters or builder types to maintain.
- **No value skips the defaults.** A struct with a default has no zero value, so `var o Options`, `make([]Options, n)` and a map read of a missing key, each of which would make a value with zeros where the type declared defaults, are refused at compile time.
- **Settings that cannot go together are refused.** `os.OpenOptions` checks its fields when it opens the file: truncating a file opened for appending, or making one opened for reading alone, is an invalid argument, not a surprise on disk.
