---
title: "35.9. Private repositories"
description: "The build fetches with your own git, so the SSH key, credential helper or token that lets you clone a private repository lets the build fetch it."
---
The build fetches with your own `git`, as you run it. An SSH key, a credential helper or a token that lets you clone a repository lets the build fetch it, with nothing to configure in Snello.

A fetch never asks for a password, since a build has no terminal to answer it. A repository you cannot reach fails with git's own words.
