# test/registry-in-situ/

The component's own validation test: the registry where it is deployed, its layers and what it would load.

Run in the running registry with `runtime run`: it finds the install's
work folder from the mrepo's own, reads the state handed over and the
store. Skipped without the mrepo.

## What it checks

- **Its position**: this mrepo is `local/avro-registry`, its repository
  there.
- **Its layers**: `main`, where its type data is, and `avro`, what its
  own runtime checks by.
- **Its protocol**, as mounted: `load`, `types`, `get`.
- **The store**: this component placed in it; every type the placed
  packages declare a contract, the runtime's three among them: what
  its load takes, strictly.

## Not here

What its `main` holds, asked of the running registry by its actions:
the component's `deployed` test, in an install of its own. A unit here
does not open the repository its runtime holds.

## Safe to run

It reads only.
