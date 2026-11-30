# test/registry-in-situ/

The component's own validation test: the registry where it is deployed, its layers and what it would load.

Run in the running registry with `runtime run`: it reads the state
handed over, the sources its packages manifest records among it, and
the packages in them. Skipped without the mrepo.

## What it checks

- **Its position**: this mrepo is `local/avro-registry`, its repository
  there.
- **Its layers**: `main`, where its type data is, and `avro`, its
  register of the types and variants it uses.
- **Its protocol**, as mounted: `load`, `types`, `get`.
- **The sources**, the folders its packages manifest records (handed
  over in `SITU`): this component among their packages; every type
  their packages declare a contract, the runtime's among them (`json`
  and `value-type/json`, `identity`, `script`, and a type at depth,
  `hook/script`, a declared variant gathered by its URI), the service
  package's `service-state`, and its own, `schema`, the type it attaches
  by: what its load takes, strictly.

## Not here

What its `main` holds, asked of the running registry by its actions:
the component's `deployed` test, in an install of its own. A unit here
does not open the repository its runtime holds.

## Safe to run

It reads only.
