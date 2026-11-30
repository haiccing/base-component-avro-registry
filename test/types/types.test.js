// The registry's core type, as it declares it (types/schema.avsc), checked
// with the engine: a valid schema, named by its package, documented
// throughout; and the fixed writer and reader of it (the registry's get,
// a runtime's schemaRead), structures fixed in code, checked against it at
// build time, by compatibility (base-docs-avro, "Build time and runtime
// apart"). No runtime is started.
import test from '../../modules/node_modules/brittle/index.js'
import { readFileSync } from '../../modules/node_modules/bare-fs/index.js'
import { join, dirname } from '../../modules/node_modules/bare-path/index.js'
import { fileURLToPath } from '../../modules/node_modules/bare-url/index.js'
import { typeOf, compatible, uriOf } from '../../modules/pear-full-square/mycelium-avro/index.js'
import { schemaWritten, SCHEMA } from '../../modules/pear-full-square/mrepo-base-avro-registry/index.js'
import { schemaRead, SCHEMA as READ } from '../../modules/pear-full-square/mrepo-base-runtime/index.js'

const here = dirname(fileURLToPath(import.meta.url))
const SCHEMA_SCHEMA = JSON.parse(readFileSync(join(here, '..', '..', 'types', 'schema.avsc'), 'utf8'))
const schema = typeOf(SCHEMA_SCHEMA)
// the declared type's own binary, both ways (the engine's)
const encode = v => Buffer.from(schema.toBuffer(v)).toString('base64')
const decode = c => ({ ...schema.fromBuffer(Buffer.from(c, 'base64')) })
// a schema as the registry stores one, its JSON text
const TEXT = JSON.stringify({ type: 'record', name: 'haiccing.testFixture.note', doc: 'A note.', fields: [{ name: 'text', type: 'string', doc: 'what it says' }] }, null, 2) + '\n'

test('the type the registry declares: a valid schema, named by its package, documented throughout, one field of a concrete type', (t) => {
  t.is(schema.name, 'haiccing.baseComponentAvroRegistry.schema', 'named by its organisation, its package, its name')
  t.is(uriOf(SCHEMA_SCHEMA.name), 'haiccing/base-component-avro-registry/schema', 'its name its URI')
  t.ok(SCHEMA_SCHEMA.doc && SCHEMA_SCHEMA.fields.every(f => f.doc), 'a doc on it and on its field')
  t.alike(SCHEMA_SCHEMA.fields.map(f => [f.name, f.type]), [['text', 'string']], 'one field, text, a string: the schema\'s JSON text, no any')
  t.alike([SCHEMA, READ], [uriOf(SCHEMA_SCHEMA.name), uriOf(SCHEMA_SCHEMA.name)], 'the type the registry attaches by, and the runtime reads by: this one')
})

test('the fixed writer and reader, checked at build time against the declared type, by compatibility', (t) => {
  const content = schemaWritten({ text: TEXT })
  t.alike(decode(content), { text: TEXT }, 'the writer\'s content read as the declared type: the same text')
  t.is(content, encode({ text: TEXT }), 'the bytes the declared type writes: the same')
  const read = schemaRead(encode({ text: TEXT }))
  t.alike(read, { text: TEXT }, 'the reader on the declared type\'s bytes: the text')
  t.alike(compatible(schema, read), { valid: true }, 'what the reader gives: compatible with the declared type')
  t.alike(schemaRead(content), { text: TEXT }, 'writer to reader: the text whole')
  const long = 'x'.repeat(5000)
  t.alike(schemaRead(schemaWritten({ text: long })), { text: long }, 'a long schema, longer than the library\'s encoding buffer: whole')
})
