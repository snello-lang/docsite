---
title: "34.1. The platforms"
description: "Snello builds for Linux, macOS and Windows, each on amd64 and arm64, and a platform's tier says what is promised of it."
---
Snello builds for three systems, Linux, macOS and Windows, each on two processors, amd64 and arm64. A platform is named as `system/processor`, `linux/arm64`, the names Go uses.

| Platform | Tier |
|---|---|
| `linux/amd64` | 1 |
| `linux/arm64` | 1 |
| `darwin/arm64` | 1 |
| `darwin/amd64` | 1, but a failure of its tests does not block a change yet |
| `windows/amd64` | 1 |
| `windows/arm64` | 2 |

A platform's tier says what is promised of it:

- **Tier 1:** built and tested on every change to Snello; a change that breaks it is not taken.
- **Tier 2:** built on every change and tested where a machine for it exists; a failure is fixed before the next release.
