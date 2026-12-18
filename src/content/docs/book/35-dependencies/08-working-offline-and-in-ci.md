---
title: "35.8. Working offline, and in CI"
description: "Where fetched modules are kept, and how snello fetch fills the module cache for a build with no network or a CI job."
---
The module cache is `snello-modules` in your user cache directory, or the directory `SNELLO_MODCACHE` names. It is apart from Snello's build cache, so clearing one never empties the other. Any module in it, or all of it, can be deleted at any time: the next build fetches what it needs again.

A build that finds every module in the cache runs no `git` and needs no network. `snello fetch` fills the cache without building. Run it:

- before going offline;
- in a CI job, before the job caches `SNELLO_MODCACHE`'s directory between runs, keyed on `snello.lock`.
