---
title: "39.2. Loading a program"
description: "How the importer finds a program's files and packages, loads them in order, and reads the standard library from a cache of export data."
---
The importer finds the program's files and every package they import.

A program is a file or a directory. The nearest `snello.mod` above it marks the module's root. An import path names one of these:

- a directory under that root, the root itself by the module's name;
- a package the compiler ships;
- a module a `require` line names, fetched by version into the module cache, as [Using a library](/book/35-dependencies/01-using-a-library/) shows.

The standard library is embedded in the compiler. It is read from inside the binary, so a build needs nothing installed beside `snello` itself.

A file's name chooses its platform: `poll_linux.snello` is built for Linux alone, as [File names for a platform](/book/34-platforms/04-file-names-for-a-platform/) shows. The importer keeps the files that match the target.

Each package's files are scanned and parsed into a syntax tree, then checked as one package. A package that is imported is loaded and checked before the package that imports it, so every name an import brings is known with its type.

## The standard library is checked once

A build does not check the standard library each time.

1. The first build that loads a standard package checks it from its files. It writes what the check made of it, its **export data**, into the cache directory, in the part kept for this `snello` binary.
2. Every build after reads that file in place of the package's files.

The program is checked against the library exactly as before, at a fraction of the cost. An entry is kept for one `snello` binary, one platform and one package. It holds a hash of its contents that every read checks, so a damaged file is made again and never trusted.

The commands that show the library's source read its files as before: `snello doc`, the language server, and a test of a standard package itself. [The cache](/book/32-the-snello-command/08-the-cache/) says where the cache directory is.
