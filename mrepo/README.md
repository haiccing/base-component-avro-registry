# mrepo/

The schema registry's part of the structure: its list of packages and its runtime config.

- **Its packages** (`packages/.layer.json`): the runtime, the protocol
  protocol, info, help, haici, this component last.
- **Its hooks** (`runtime/hooks/`): at `boot`, `avro-registry`,
  `haici`, `help`, `info` and `runtime` activated; its `commission`, below.
- **No service**: it answers as soon as its commission is done.
- **Its type data in its `main`**, one topic, the types held by URI
  (`held-types`), loaded by its commission; its variant laid here,
  `avro/variants/main.json`.
- **Its own `avro` layer**: no types laid in; no registry link; its
  links' index laid empty (`links/first.json`).

## Runtime config

- **`commission`** (the human, 2026-11-26: "It should then do the
  commissioning: building the proper contents of the schema registry";
  "we do a full load once it is up and running?"), run by its runtime
  as it starts (a deploy; again at a restart): `avro-registry/load`, every type file of the packages
  in the install's sources checked as a contract and committed into its `main`, a record of the types held;
  then `info/extract`. Strict: a type file that is no contract, or one
  changed under a URI it holds, fails the line, and with it the deploy.
- **Idempotent**: again, what is missing is added, the rest left.
