---
title: "38.7. Not there yet"
description: "Homebrew and winget packages and a container image come after the first release, and the binaries are not yet signed."
---
Homebrew and winget packages, and a container image, come after the first release. Until then, the script is the way to keep current.

The binaries are not yet signed with an Apple Developer ID or an Authenticode certificate. So a browser download is quarantined on macOS and warned about on Windows, while what the script and `curl` download is not.
