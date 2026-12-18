---
title: "38.2. By hand, from a release"
description: "Every release on the Releases page holds one archive per platform, each with the binary, the license and the README:"
---
Every release on the [Releases page](https://github.com/snello-lang/snello/releases) holds one archive per platform, each with the binary, the license and the README:

| Platform | Archive |
|---|---|
| Linux, x86-64 | `snello-VERSION-linux-amd64.tar.gz` |
| Linux, arm64 | `snello-VERSION-linux-arm64.tar.gz` |
| macOS, Apple silicon | `snello-VERSION-darwin-arm64.tar.gz` |
| macOS, Intel | `snello-VERSION-darwin-amd64.tar.gz` |
| Windows, x86-64 | `snello-VERSION-windows-amd64.zip` |
| Windows, arm64 | `snello-VERSION-windows-arm64.zip` |

1. **Download** the archive, and from the same release `SHA256SUMS` and `SHA256SUMS.sigstore.json`, into one directory. Download with `curl` or `gh` rather than a browser: macOS marks what a browser downloads as quarantined and refuses to run it until the binaries are signed, which `xattr -d com.apple.quarantine snello` undoes.
2. **Check it.** `sha256sum -c --ignore-missing SHA256SUMS`, `shasum -a 256` on macOS, says the archive is the one the release lists. With [cosign](https://github.com/sigstore/cosign) 3 or later, `cosign verify-blob --bundle SHA256SUMS.sigstore.json --certificate-oidc-issuer https://token.actions.githubusercontent.com --certificate-identity-regexp '^https://github.com/snello-lang/snello/\.github/workflows/release\.yml@refs/tags/v' SHA256SUMS` says the list was signed by this repository's release workflow and nothing else; with the [GitHub CLI](https://cli.github.com/), `gh attestation verify snello-VERSION-linux-amd64.tar.gz --repo snello-lang/snello` says the workflow on that commit built the archive, and the same with `--predicate-type https://spdx.dev/Document/v3` says the workflow attested an SBOM in SPDX 3.0.1 to that archive; the SBOM it vouches for is the one inside the attestation, which `--format json --jq '.[0].verificationResult.statement.predicate'` prints, and `snello-VERSION-linux-amd64.spdx.json` beside the archive is the same document. The release's notes carry the same lines and every archive's checksum.
3. **Unpack it and put `snello` on your path.** Linux and macOS: `tar -xzf snello-VERSION-linux-amd64.tar.gz`, then `mv snello-VERSION-linux-amd64/snello ~/.local/bin/`, or any directory on your path. Windows: unzip the archive and add its folder to your `Path`, through Settings, or `setx Path "%Path%;C:\path\to\snello-VERSION-windows-amd64"` and a new terminal.
4. **Install clang** as the next section says, and run `snello doctor`.

**Upgrade:** the same four steps with the next release's archive. **Uninstall:** remove the binary.
