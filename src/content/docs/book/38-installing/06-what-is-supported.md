---
title: "38.6. What is supported"
description: "A tier-1 platform is tested on every change, a failure blocks the change, and a release whose archive fails its smoke test on it is not published; a tier-2…"
---
| Platform | Archive | Tier | Oldest system its programs run on |
|---|---|---|---|
| Linux, x86-64 | `linux-amd64` | 1 | kernel 5.4 with glibc 2.29 |
| Linux, arm64 | `linux-arm64` | 1 | kernel 5.4 with glibc 2.29 |
| macOS, Apple silicon | `darwin-arm64` | 1 | macOS 14.4 |
| macOS, Intel | `darwin-amd64` | 1 once its tests pass on every change; its archive is smoke-tested before a release as tier 1's are | macOS 14.4 |
| Windows, x86-64 | `windows-amd64` | 1 | Windows 10, Windows Server 2016 |
| Windows, arm64 | `windows-arm64` | 2 | Windows 10, Windows Server 2016 |

A tier-1 platform is tested on every change, a failure blocks the change, and a release whose archive fails its smoke test on it is not published; a tier-2 platform's failure is fixed before the next release, and its archive's tier is named in the release notes. [Chapter 34](/book/34-platforms/) says what each tier promises and why each system's oldest version is the one it is. The `snello` binary itself is a static program and runs on any Linux, musl's included; the column is about the programs it builds.

A build needs **clang 15 or later** beside the binary, as [the section above](/book/38-installing/04-what-a-build-needs-beside-the-binary/) says, and `snello doctor` checks it by compiling a line of what Snello writes rather than reading a version number.

**The releases that get fixes** are the latest two minor releases: a fix lands in a patch release of the latest, and of the one before it when it matters there, security fixes in both on the same day. An older release gets none, and a pre-release none: its fixes go into the next pre-release or release. [SECURITY.md](/community/security/) says how to report a vulnerability.

**A `0.x` release may break programs.** Until `1.0.0`, a minor release, or a pre-release on the way to one, may change the language, the library or the command for every module, so that a program needs changing; its release notes say what changed and what to write instead, under **Breaking changes**, before anything else. A module's `snello` line names the release it was written for, and a compiler older than that release refuses the module and says to install a newer one; the line is also what lets a later release tell which modules were written before a change. From `1.0.0` on, a program written for `1.x` builds with every later `1.y`.
