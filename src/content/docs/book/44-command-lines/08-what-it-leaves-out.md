---
title: "44.8. What it leaves out"
description: "What cli does not do: flags from the environment or files, completions, colour, prompts, optional values, maps, exclusive groups and --version."
---
The `cli` package leaves out:

- environment variables and configuration files as a flag's source;
- shell completions;
- colour;
- prompts;
- a flag whose value is optional, `--color[=WHEN]`;
- maps;
- groups of flags that exclude each other, which an enum choice says better.

There is no `--version`, since the library knows no version. Declare `Version bool` and print your own.
