---
title: "44.7. Mistakes in the declaration"
description: "What a declaration gets wrong in one field is refused when the program is compiled; what two fields get wrong together is an error from every Parse."
---
A mistake in the struct you declare is found in one of two places, by what it involves.

## In one field: when the program is compiled

What a field's type or attributes get wrong is refused when the program is compiled. The message gives the chain of calls that reached it, and its `why:` line says what is wrong. For a `string` field marked `@cli.Count`:

```text
cli.Parse<O>, cli.parseCommand<O>, cli.table<O>, cli.countRole<string>

  why: cli.Count counts a flag's uses into an integer field
```

These are refused the same way:

- a type `cli` cannot read;
- an enum value whose variant holds a field;
- `@cli.Short` or `@cli.Count` on an operand or on the subcommand;
- `@cli.Help` on the subcommand's field;
- `@cli.Subcommand` on a field that is no enum.

## In two fields together: from every Parse

What two fields get wrong together is an error of kind `Declaration` from every `Parse`, naming the fields. So the program's first run, or its first test, shows it:

- two fields answering to `--port`, or to `-x`;
- a bool `Cache` beside a field `NoCache`, whose `--no-cache` would be both;
- a field taking `--help` or `-h`;
- an operand after a slice;
- a required operand after one that may be left out, which could only be given by giving both;
- two subcommands, or two choices of an enum, answering to one name, `HTTP` and `Http`.
