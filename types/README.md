# types/

The core types the schema registry declares, an AVRO schema each.

| type | |
|---|---|
| `schema.avsc` | `haiccing.baseComponentAvroRegistry.schema`. A schema as the registry gives it, the attachment of `avro-registry/get`: one field, `text`, the schema's JSON text, as stored in its `main`. |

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
- **Gathered with the rest**: loaded by the registry's own
  `avro-registry/load` from the install's sources, as any package's type.
