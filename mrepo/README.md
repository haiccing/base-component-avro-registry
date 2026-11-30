# mrepo/

The schema registry's part of the structure: its list of packages and its runtime config.

- **Its packages** (`packages/.layer.json`): the runtime, the protocol
  protocol, info, this component last.
- **Its hooks** (`runtime/hooks/`): at `boot`, `avro-registry`, `info`
  and `runtime` activated; its `commission`, below.
- **No service**: no service state topic; it answers as soon as its
  commission is done.
- **Its type data in its `main`**, `main/<org>/<package>/<name>.avsc`,
  a declared variant deeper, loaded by its commission.
- **Its own `avro` layer**: no types laid in (nothing preloaded), the
  runtime's variants; no link to the registry (it never requests a
  type).

## Runtime config

- **`commission`** (the human, 2026-11-26: "It should then do the
  commissioning: building the proper contents of the schema registry";
  "we do a full load once it is up and running?"), run by its runtime
  as it starts (a deploy; again at a restart): `avro-registry/load`, every type file of the packages
  in the install's sources checked as a contract and committed into its `main`;
  then `info/extract`. Strict: a type file that is no contract, or one
  changed under a URI it holds, fails the line, and with it the deploy.
- **Idempotent**: again, what is missing is added, the rest left.
