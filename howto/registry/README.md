# registry

The schema registry read and refreshed: its types by URI, one with its fingerprint, loaded again.

The registry is there once the install is booted: the boot deploys it.
Its types are listed and read; after a package comes into the sources,
`load` again brings that package's types in, each checked as a contract.

## Steps

The script, [steps.haicc](steps.haicc): each line as typed after `haicc`, what it answers under it; run with `howto/run`, shown here at info extraction.

## Notes

- **Where they are**: the registry's `main`, a file a type at its URI.
- **Strict**: a package in the sources with a type file that is no contract and
  `load` loads nothing, each problem said; the registry keeps what it
  had.
- **A package's own `types/` only**: types are a package's.
- **Its validation test**, in the running registry: `runtime/run .
  packages/haiccing/base-component-avro-registry/test/validate-in-situ`.
