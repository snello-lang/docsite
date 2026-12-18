---
title: "44.6. Subcommands"
description: "A tool with subcommands, as git commit or snello build, marks a field @cli.Subcommand."
---
A tool with subcommands, as `git commit` or `snello build`, marks a field `@cli.Subcommand`. Its type is an enum: each variant is a subcommand, named by the variant in kebab case, and holds nothing or one struct, the subcommand's own options, read by the same rules.

```snello ignore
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
```

`tool -v build -o out -r` sets `Verbose` for the tool and gives `Build` with `Output` `"out"` and `Release` `true`: the flags before the subcommand's name are the tool's, the words after it the subcommand's. `tool build --help` prints the help of `build`, headed by its `Help`, even when the tool's own flags before the name hold a mistake, and `tool biuld` says `unknown subcommand "biuld": did you mean build?`. The subcommand must be given unless the field is an option, `Command?`, which is `None` without one, or `@cli.Required` says it must be anyway. The help of a subcommand goes on its variant: `@cli.Help` on the field is refused, since nothing would print it. A struct with a subcommand takes no operands of its own, which would read as the subcommand's name.
