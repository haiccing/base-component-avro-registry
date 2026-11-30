// The registry's core type, as it declares it (types/schema.avsc), checked
// with the engine: a valid schema, named by its package, documented
// throughout; and the fixed writer and reader of it (the registry's get,
// a runtime's schemaRead), structures fixed in code, checked against it at
// build time, by compatibility (base-docs-avro, "Build time and runtime
// apart"). The types held: what load writes into the registry's main and
// what a runtime keeps in its avro/types, each by the update helper,
// compatible with held-types; its records whole against held-types/record
// (the runtime package's record read from its bundle in the sources;
// skipped without them); its variant laid for the registry's main. No
// runtime is started.
import test from '../../modules/node_modules/brittle/index.js'
import process from '../../modules/node_modules/bare-process/index.js'
import { readFileSync, existsSync } from '../../modules/node_modules/bare-fs/index.js'
import { join, dirname, resolve } from '../../modules/node_modules/bare-path/index.js'
import Bundle from '../../modules/node_modules/bare-bundle/index.js'
import { fileURLToPath } from '../../modules/node_modules/bare-url/index.js'
import { typeOf, compatible, valid, uriOf, partsOf } from '../../modules/pear-full-square/mycelium-avro/index.js'
import { update } from '../../modules/pear-full-square/mycelium-topic-folder/index.js'
import { schemaWritten, SCHEMA, MAIN, HELD_TYPE } from '../../modules/pear-full-square/mrepo-base-avro-registry/index.js'
import { schemaRead, SCHEMA as READ, HELD, HELD_TYPE as KEPT } from '../../modules/pear-full-square/mrepo-base-runtime/index.js'

const here = dirname(fileURLToPath(import.meta.url))
const SCHEMA_SCHEMA = JSON.parse(readFileSync(join(here, '..', '..', 'types', 'schema.avsc'), 'utf8'))
const named = {}
const schema = typeOf(SCHEMA_SCHEMA, named)
const HELD_TYPES = JSON.parse(readFileSync(join(here, '..', '..', 'types', 'held-types.avsc'), 'utf8'))
const heldTypes = typeOf(HELD_TYPES, named)
const SOURCES = resolve(process.env.SOURCES || join(here, '..', '..', '..', '..', 'sources'))
const RUNTIME = join(SOURCES, 'haiccing', 'base-package-runtime.bundle')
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

test('the types held: one document by URI, each a schema; what load and a runtime\'s request write, by the update helper, each compatible; the records whole against held-types/record; the registry main\'s variant', async (t) => {
  t.alike([heldTypes.name, uriOf(HELD_TYPES.name), HELD_TYPES.fields.map(f => f.name)], ['haiccing.baseComponentAvroRegistry.heldTypes', 'haiccing/base-component-avro-registry/held-types', ['types']], 'named by its package, its URI; a named record of one field, the map')
  t.ok(HELD_TYPES.doc && HELD_TYPES.fields.every(f => f.doc), 'documented')
  t.alike([HELD_TYPE, KEPT, MAIN, HELD], [uriOf(HELD_TYPES.name), uriOf(HELD_TYPES.name), '/main', '/avro/types'], 'the type the registry\'s main and a runtime\'s avro/types are written by: this one')
  const none = { select: async () => [], read: async () => null }
  const loaded = await update(none, MAIN, HELD_TYPE, 'types', [{ key: 'haiccing/test-fixture/note', value: { text: TEXT } }])
  const kept = await update(none, HELD, KEPT, 'types', [{ key: 'haiccing/test-fixture/note', value: schemaRead(schemaWritten({ text: TEXT })) }])
  for (const [what, rec] of [['the registry\'s main, as load writes it', loaded], ['an mrepo\'s avro/types, as a runtime keeps a type requested', kept]]) {
    t.alike([compatible(heldTypes, rec.value), valid(heldTypes, rec.value)], [{ valid: true }, { valid: true }], `${what}: its value a held-types`)
  }
  t.alike(JSON.parse(readFileSync(join(here, '..', '..', 'mrepo', 'avro', 'variants', 'main.json'), 'utf8')), { type: 'haiccing/base-component-avro-registry/held-types/record' }, 'its variant, the registry\'s main: laid by this component')
  if (!existsSync(RUNTIME)) return
  const b = Bundle.from(readFileSync(RUNTIME))
  const of = name => JSON.parse(b.read(`/types/${name}.avsc`).toString())
  const all = { ...named }
  typeOf(of('json'), all)
  const RECORD = of('record')
  const whole = typeOf({ ...RECORD, name: `${HELD_TYPES.name}.${partsOf(RECORD.name).type}`, fields: [...RECORD.fields, { name: 'value', type: ['null', HELD_TYPES.name], default: null, doc: 'its value' }] }, all)
  t.alike([compatible(whole, loaded), compatible(whole, kept)], [{ valid: true }, { valid: true }], 'the records whole: compatible with held-types/record')
})
