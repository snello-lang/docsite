---
title: "38.2. By hand, from a release"
description: "How to download a release's archive, check its checksums, signature, provenance and SBOM, put snello on your path, and upgrade or uninstall."
---
Every release on the [Releases page](https://github.com/snello-lang/snello/releases) holds one archive per platform. Each holds the binary, the license and the README:

| Platform | Archive |
|---|---|
| Linux, x86-64 | `snello-VERSION-linux-amd64.tar.gz` |
| Linux, arm64 | `snello-VERSION-linux-arm64.tar.gz` |
| macOS, Apple silicon | `snello-VERSION-darwin-arm64.tar.gz` |
| macOS, Intel | `snello-VERSION-darwin-amd64.tar.gz` |
| Windows, x86-64 | `snello-VERSION-windows-amd64.zip` |
| Windows, arm64 | `snello-VERSION-windows-arm64.zip` |

## 1. Download

Download the archive into one directory, with `SHA256SUMS` and `SHA256SUMS.sigstore.json` from the same release.

Download with `curl` or `gh` rather than a browser. macOS marks what a browser downloads as quarantined, and refuses to run it until the binaries are signed. `xattr -d com.apple.quarantine snello` undoes the mark.

## 2. Check it

Each check says one thing:

- **The checksum.** `sha256sum -c --ignore-missing SHA256SUMS`, or `shasum -a 256` on macOS, says the archive is the one the release lists.
- **The signature.** With [cosign](https://github.com/sigstore/cosign) 3 or later, this says the list was signed by Snello's release workflow and nothing else:

  ```sh
  cosign verify-blob --bundle SHA256SUMS.sigstore.json --certificate-oidc-issuer https://token.actions.githubusercontent.com --certificate-identity-regexp '^https://github.com/snello-lang/snello/\.github/workflows/release\.yml@refs/tags/v' SHA256SUMS
  ```

- **The provenance.** With the [GitHub CLI](https://cli.github.com/), this says the workflow on that commit built the archive:

  ```sh
  gh attestation verify snello-VERSION-linux-amd64.tar.gz --repo snello-lang/snello
  ```

- **The SBOM.** The same command with `--predicate-type https://spdx.dev/Document/v3` says the workflow attested an SBOM in SPDX 3.0.1 to that archive. The SBOM it vouches for is the one inside the attestation, which `--format json --jq '.[0].verificationResult.statement.predicate'` prints. `snello-VERSION-linux-amd64.spdx.json` beside the archive is the same document.

The release's notes carry the same lines, and every archive's checksum.

## 3. Unpack it and put snello on your path

On Linux and macOS:

```sh
tar -xzf snello-VERSION-linux-amd64.tar.gz
mv snello-VERSION-linux-amd64/snello ~/.local/bin/
```

Any directory on your path does instead of `~/.local/bin`.

On Windows, unzip the archive and add its folder to your `Path`, through Settings, or with this line and a new terminal:

```powershell
setx Path "%Path%;C:\path\to\snello-VERSION-windows-amd64"
```

## 4. Install clang

Install clang as [What a build needs beside the binary](/book/38-installing/04-what-a-build-needs-beside-the-binary/) says, and run `snello doctor`.

**Upgrade:** the same four steps with the next release's archive.

**Uninstall:** remove the binary.
