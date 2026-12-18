---
title: "44.8. What it leaves out"
description: "Environment variables and configuration files as a flag's source, shell completions, colour, prompts, a flag whose value is optional, --color[=WHEN], maps,…"
---
Environment variables and configuration files as a flag's source, shell completions, colour, prompts, a flag whose value is optional, `--color[=WHEN]`, maps, and groups of flags that exclude each other, which an enum choice says better. There is no `--version`, since the library knows no version: declare `Version bool` and print your own.
