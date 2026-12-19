---
title: "52.3. What is left out"
description: "What os.MapFile does not do: write through a mapping, map part of a file, or follow a file that grows."
---
`os.MapFile` leaves out:

- **writing through a mapping:** a mapping is for reading, and a program writes the file through a `File`;
- **mapping part of a file:** the whole file is mapped, from its first byte;
- **following a file that grows:** the mapping is as long as the file was when it was mapped, and a program maps the file again to read what was added.
