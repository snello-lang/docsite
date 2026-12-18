---
title: "36.8. Errors"
description: "The errors os/exec reports when a program cannot start, a wait fails or a pipe breaks, what each means and what to do."
---
These are the errors `os/exec` reports, what each means, and what to do:

| The message | What it means, and what to do |
|---|---|
| `exec NAME: executable file not found in $PATH` | Nothing runs by that name; `%PATH%` on Windows |
| `exec NAME: cannot run executable found relative to current directory` | `PATH` holds `.` or an empty entry, and the program was found through it; run it as `./NAME` |
| `exec NAME: permission denied`, `exec NAME: no such file or directory` | The system refused to start it: not executable, or a path that names nothing |
| `exec NAME.bat: a batch file runs through cmd.exe: run it as cmd /c` | Windows runs a `.bat` or `.cmd` file through `cmd.exe`, which reads the arguments its own way; name `cmd` and quote them for it |
| `wait: no child processes` | Something else in this program, a bound library, collected the child's end; how it ended is lost |
| `wait: operation cancelled`, `read stdout: operation cancelled` | The task's scope was cancelled while it waited; the child runs on |
| `wait: i/o timeout` | The task's deadline passed while it waited; the child runs on |
| `write stdin: broken pipe` | The child closed its input, or ended; `Written()` has what it took |
