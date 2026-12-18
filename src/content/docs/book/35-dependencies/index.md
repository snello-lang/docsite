---
title: "35. Dependencies"
description: "How a Snello program uses a library from a git repository: requiring it by version, locking it, updating, removing, and publishing a library."
---
A Snello program uses a library someone else wrote by naming the library's git repository and a release of it. The build fetches the library, checks it, and records exactly what it built against, so every machine that builds the program builds the same thing. There is nothing to install, and no copy of the library to keep in your repository: dependencies are fetched and just work.

This chapter shows how to require a library, how versions and the lock file work, how to update, remove and inspect your dependencies, how to build offline and from private repositories, and how to publish a library of your own. Its last page lists the messages you may meet and what to do about each.

The reasoning behind dependencies is in the design note [Packages and modules](https://github.com/snello-lang/snello/blob/main/_docs/design/08-packages.md).
