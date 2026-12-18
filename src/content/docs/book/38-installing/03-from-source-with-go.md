---
title: "38.3. From source, with Go"
description: "The compiler is written in Go, with nothing but Go's standard library, so with Go 1.27.2 or later on your machine:"
---
The compiler is written in Go, with nothing but Go's standard library, so with Go 1.27.2 or later on your machine:

```sh
go install github.com/snello-lang/snello/cmd/snello@latest
```

puts the latest tagged release's compiler into Go's `bin` directory, `~/go/bin` unless `GOBIN` says otherwise, built from source. It says `devel` where a release says `stable`, since it carries no channel, and is otherwise the same compiler. To work on the compiler, clone it instead:

```sh
git clone https://github.com/snello-lang/snello
cd snello
go build -o bin/snello ./cmd/snello
```

`make build` does the same inside the Linux image CI uses, for a build that matches CI's; it needs Docker, and `NATIVE=1 make build` uses the Go on your machine instead. The [contribution guide](https://github.com/snello-lang/snello/blob/main/CONTRIBUTING.md) has the rest.

**Upgrade:** `go install …@latest` again, or `git pull` and `go build`. **Uninstall:** remove the binary.
