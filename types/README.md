# types/

The core types the schema registry declares, an AVRO schema each.

| type | |
|---|---|
| `schema.avsc` | `haiccing.baseComponentAvroRegistry.schema`. A schema as the registry gives it, the attachment of `avro-registry/get`, and as a type is held: one field, `text`, the schema's JSON text. |
| `held-types.avsc` | `haiccing.baseComponentAvroRegistry.heldTypes`. The types held, `{ types: { <uri>: schema } }`, a named record of one field holding the map: the value of the registry's `main`, one topic, and of an mrepo's `avro/types`, one topic. Its records' variant, `.../held-types/record`: the registry's `main` laid by this component (`mrepo/avro/variants/main.json`), every mrepo's `avro/types` by the runtime package. |

Each is the type's base schema, named `<org>.<package>.<name>` in data
names, a `doc` on it and on every field (`base-docs-avro`, "In a
package").

## Design

- **The platform gives correct contract information** (`base-docs-avro`,
  "Data shapes"): what the registry attaches is typed by this type, not
  `avro/string`, whether or not the receiver reads it.
- **Not an "any"**: a schema's own form is its JSON text, the AVRO
  schema language's, so its one field is that text, a concrete string;
  no value of another type is hidden in it (`base-docs-avro`, "Data
  shapes": "No free-form JSON, no 'any'").
- **A fixed structure, nothing preloaded** (`base-docs-avro`, "Build
  time and runtime apart"): written by code made for it in the registry
  (`mrepo-base-avro-registry`, `get`'s fixed writer) and read by code
  made for it in a runtime (`mrepo-base-runtime`, `schemaRead`), its
  binary a string's; both checked against this type at build time, by
  compatibility, in the package's `types` test. A schema never changes
  under its URI, so both stay right.
- **The types held, the registry's concern** (`base-docs-avro`, "A type
  is the package's whose concern its content is"): what the registry
  holds and what an mrepo keeps of what it gives are one document by
  URI, `held-types`, this component's, though the runtime writes and
  reads an mrepo's; changed by the registry's `load` through `updateOf`
  (`mrepo-base-request`'s: its latest read through `exec.xpath`), by the
  runtime's own through `mycelium-topic-folder`'s `update`, by code made
  for it, no schema held at runtime; checked at
  build time in this package's `types` test, by compatibility.
- **Gathered with the rest**: loaded by the registry's own
  `avro-registry/load` from the install's sources, as any package's type.
