---
title: "38.6. What is supported"
description: "The platforms and their tiers, the oldest systems programs run on, what a build needs, which releases get fixes, and what a 0.x release may break."
---
These are the platforms a release has an archive for, their tiers, and the oldest system the programs built for each run on:

| Platform | Archive | Tier | Oldest system its programs run on |
|---|---|---|---|
| Linux, x86-64 | `linux-amd64` | 1 | kernel 5.4 with glibc 2.29 |
| Linux, arm64 | `linux-arm64` | 1 | kernel 5.4 with glibc 2.29 |
| macOS, Apple silicon | `darwin-arm64` | 1 | macOS 14.4 |
| macOS, Intel | `darwin-amd64` | 1 once its tests pass on every change; its archive is smoke-tested before a release as tier 1's are | macOS 14.4 |
| Windows, x86-64 | `windows-amd64` | 1 | Windows 10, Windows Server 2016 |
| Windows, arm64 | `windows-arm64` | 2 | Windows 10, Windows Server 2016 |

The tiers promise this:

- **Tier 1:** tested on every change, and a failure blocks the change. A release whose archive fails its smoke test on a tier-1 platform is not published.
- **Tier 2:** a failure is fixed before the next release, and the archive's tier is named in the release notes.

[The platforms](/book/34-platforms/01-the-platforms/) says what each tier promises, and [The oldest version of each system](/book/34-platforms/02-the-oldest-version-of-each-system/) lists the oldest versions.

The `snello` binary itself is a static program, and runs on any Linux, musl's included. The last column is about the programs it builds.

## What a build needs

A build needs **clang 15 or later** beside the binary, as [What a build needs beside the binary](/book/38-installing/04-what-a-build-needs-beside-the-binary/) says. `snello doctor` checks it by compiling a line of what Snello writes, rather than by reading a version number.

## The releases that get fixes

The latest two minor releases get fixes:

- A fix lands in a patch release of the latest, and of the one before it when it matters there.
- A security fix lands in both on the same day.
- An older release gets none, and a pre-release gets none: its fixes go into the next pre-release or release.

The [security policy](/community/security/) says how to report a vulnerability.

## A 0.x release may break programs

Until `1.0.0`, a minor release, or a pre-release on the way to one, may change the language, the library or the command for every module, so that a program needs changing. Its release notes say what changed and what to write instead, under **Breaking changes**, before anything else.

A module's `snello` line names the release it was written for:

- A compiler older than that release refuses the module, and says to install a newer one.
- A later release reads the line to tell which modules were written before a change.

From `1.0.0` on, a program written for `1.x` builds with every later `1.y`.
