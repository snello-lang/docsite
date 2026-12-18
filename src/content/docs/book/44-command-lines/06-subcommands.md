---
title: "44.6. Subcommands"
description: "A field marked @cli.Subcommand is an enum whose variants are the subcommands, each holding nothing or a struct of its own options."
---
A tool with subcommands, as `git commit` or `snello build`, marks a field `@cli.Subcommand`. Its type is an enum:

- each variant is a subcommand, named by the variant in kebab case;
- a variant holds nothing, or one struct: the subcommand's own options, read by the same rules.

```snello title="tool.snello"
# package main
#
# import "cli"
#
struct Tool @cli.Help("a tool of subcommands") {
	Verbose bool    @cli.Short('v')
	Command Command @cli.Subcommand
}

enum Command {
	Build(BuildOptions) @cli.Help("compile the program")
	Clean               @cli.Help("remove what was built")
}

struct BuildOptions {
	Output  string @cli.Short('o') @cli.Required @cli.Help("where to write it")
	Release bool   @cli.Short('r') @cli.Help("optimize")
}
#
# func main() {
# 	match cli.Parse<Tool>(ref []string{"tool", "-v", "build", "-o", "out", "-r"}) {
# 		Ok(tool) => {
# 			_ = tool
# 		},
# 		Err(e) => e.Exit(),
# 	}
# }
```

`tool -v build -o out -r` sets `Verbose` for the tool, and gives `Build` with `Output` `"out"` and `Release` `true`. The flags before the subcommand's name are the tool's; the words after it are the subcommand's.

## Help and mistakes

- `tool build --help` prints the help of `build`, headed by its `Help`, even when a flag of the tool's before the name has a value it cannot read. An unknown flag before the name is reported instead.
- `tool biuld` says `unknown subcommand "biuld": did you mean build?`.
- The help of a subcommand goes on its variant. `@cli.Help` on the field is refused, since nothing would print it.

## When a subcommand is given

The subcommand must be given. A field that is an option, `Command?`, is `None` without one, unless `@cli.Required` says it must be given anyway.

A struct with a subcommand takes no operands of its own, which would read as the subcommand's name.
