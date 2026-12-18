---
title: "44.7. Mistakes in the declaration"
description: "What a field's type or attributes get wrong is refused when the program is compiled, with the chain of calls that reached it:"
---
What a field's type or attributes get wrong is refused when the program is compiled, with the chain of calls that reached it:

```
cli.Parse<O>, cli.parseCommand<O>, cli.table<O>, cli.countRole<string>: cli.Count counts a flag's uses into an integer field
```

A type `cli` cannot read, an enum value whose variant holds a field, `@cli.Short` or `@cli.Count` on an operand or the subcommand, `@cli.Help` on the subcommand's field, and `@cli.Subcommand` on a field that is no enum are refused the same way. What two fields get wrong together, two answering to `--port` or to `-x`, a bool `Cache` beside a field `NoCache`, whose `--no-cache` would be both, a field taking `--help` or `-h`, an operand after a slice, a required operand after one that may be left out, which could only be given by giving both, and two subcommands or two choices of an enum answering to one name, `HTTP` and `Http`, is an error of kind `Declaration` from every `Parse`, naming the fields, so the program's first run or its first test shows it.
