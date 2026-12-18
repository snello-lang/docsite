---
title: "38.3. From source, with Go"
description: "How to install snello from source with go install, or clone and build it to work on the compiler, and how to upgrade or uninstall."
---
The compiler is written in Go, with nothing but Go's standard library. With Go 1.27.2 or later on your machine, this line builds the latest tagged release's compiler from source:

```sh
go install github.com/snello-lang/snello/cmd/snello@latest
```

It puts `snello` into Go's `bin` directory, `~/go/bin` unless `GOBIN` says otherwise. It says `devel` where a release says `stable`, since it carries no channel. Otherwise it is the same compiler.

To work on the compiler, clone it instead:

```sh
git clone https://github.com/snello-lang/snello
cd snello
go build -o bin/snello ./cmd/snello
```

The [contribution guide](https://github.com/snello-lang/snello/blob/main/CONTRIBUTING.md) has the rest.

**Upgrade:** `go install …@latest` again, or `git pull` and `go build`.

**Uninstall:** remove the binary.
