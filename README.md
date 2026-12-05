# base-component-avro-registry

The schema registry: an install's core types, each checked as a contract, the authoritative point for schemas.

A fixture of the install, an mrepo of its own at a fixed position,
`local/avro-registry`. It holds every core type the packages in the
install's sources declare (the packages that can be loaded, not only
those loaded) in its `main`, one topic, the types held by URI
(`held-types`). The boot deploys
it; its commission loads it from the sources, strictly: the folders its
packages manifest records. Its
protocol, `avro-registry`: `load` builds or refreshes its type data,
`types` lists it, `get` reads one type.

## Links

- [load](modules/pear-full-square/mrepo-base-avro-registry/external/load/)
- [types](modules/pear-full-square/mrepo-base-avro-registry/external/types/)
- [get](modules/pear-full-square/mrepo-base-avro-registry/external/get/)
- [howto](howto/)
- [types](types/)
- [mrepo](mrepo/)
- [test](test/)
- [test-reports](test-reports/)
- [modules](modules/)

## Included packages

- [base-package-runtime](../base-package-runtime/)
- [base-package-protocol](../base-package-protocol/)
- [base-package-info](../base-package-info/)
- [base-package-help](../base-package-help/)
- [base-package-haici](../base-package-haici/)

## Config

The `avro-registry` protocol's, in `protocol.js`; no state, no default action.

| action | offered at | arguments |
|---|---|---|
| `load` | the mrepo itself (`.`) | none |
| `types` | the mrepo itself (`.`) | none |
| `get` | any URI (`**`): the type's URI, written where the URI is | none |

## Deploying

By the boot mrepo's own boot hook, before anything is taken in:

```
boot/deploy avro-registry haiccing/base-component-avro-registry
```

A fixture: its position fixed, `local/avro-registry`, the same in every
install.

## Package

- `protocol.js`: the `avro-registry` protocol, its config and its
  actions, from `mrepo-base-avro-registry`.
- `types/`: its core type, `schema`, what `get` attaches (a schema's
  JSON text), by which the platform gives correct contract
  information.
- `mrepo/`: its list, its boot hook and its commission.
- `howto/`: `registry`, its actions on an install.
- `main.js`: the dispatcher, the bundle's main, generated.
