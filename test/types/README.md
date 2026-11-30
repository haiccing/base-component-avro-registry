# test/types/

The registry's core type checked with the engine, and the fixed writer and reader of it against it.

The type is in [types/](../../types/): `schema`, what `avro-registry/get`
attaches. No runtime is started here.

## What it checks

- **The type**: a valid schema, named by its package, its name its URI,
  a `doc` on it and on its field; one field, `text`, a string, no any.
  The type the registry attaches by (`mrepo-base-avro-registry`,
  `SCHEMA`) and the one a runtime reads by (`mrepo-base-runtime`,
  `SCHEMA`) are this one.
- **The fixed writer and reader** (`base-docs-avro`, "Build time and
  runtime apart": a structure fixed in code checked against its declared
  type at build time, by compatibility): the registry's writer
  (`schemaWritten`), its content read as the declared type, the same
  text, the same bytes the type writes; a runtime's reader
  (`schemaRead`) on the type's bytes, the text, compatible with the
  type; the writer to the reader, whole, a long schema too.

## In situ

In the `validate-in-situ` set too: run where the component is deployed
(`runtime/run . packages/haiccing/base-component-avro-registry/test/validate-in-situ`),
it checks the type and the code the running mrepo's own copy of the
package carries. It writes nothing.

## Not here

The answer through a deploy, a runtime requesting a type of the real
registry: the runtime package's `deployed` test, the end-to-end proof.
