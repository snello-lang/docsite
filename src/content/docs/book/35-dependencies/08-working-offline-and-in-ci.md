---
title: "35.8. Working offline, and in CI"
description: "The module cache is snello-modules in your user cache directory, or the directory SNELLO_MODCACHE names."
---
The module cache is `snello-modules` in your user cache directory, or the directory `SNELLO_MODCACHE` names. It is apart from Snello's build cache, so clearing one never empties the other, and any module in it, or all of it, can be deleted at any time: the next build fetches what it needs again.

A build that finds every module in the cache runs no `git` and needs no network. `snello fetch` fills the cache without building, which is what to run before going offline, or in a CI job before it caches `SNELLO_MODCACHE`'s directory between runs, keyed on `snello.lock`.
