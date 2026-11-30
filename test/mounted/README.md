# test/mounted/

The package's own test: its protocol as it is mounted, without an mrepo.

The package's `protocol.js` is what a runtime loads. It is loaded here
and checked: what it provides, its config, and each action run on a
minimal execution over a work folder written for the test, a map
standing in for its `main`.

## What it checks

- **What it provides**: one protocol, `avro-registry`, with a function
  for every action configured and no other.
- **Its config, value by value**: the package that brings it; `load`
  and `types` at the mrepo itself, `get` at any URI; no default, no
  arguments, no state, no target.
- **`load`**: from a sources folder its packages manifest records;
  strict, a type file that is no contract and nothing is loaded, said;
  then a package's type into its
  `main`; again, nothing written; its schema changed in its package:
  refused.
- **`types`**: the types there, by URI.
- **`get`**: one by its URI: what it is, its fingerprint, its schema as
  it is stored, attached by the registry's type, the wrapper built
  (read back by the runtime's fixed reader).
- **Nothing forgotten**: the last test fails when the config names an
  action that was not run here, or one that wrote nothing into the
  request's log as it ran.

## Not here

The protocol in the running registry: its how-to, `registry`, and its
validation test, `registry-in-situ`.
