// The package's protocol as it is mounted: its protocol.js, what a runtime
// loads through the dispatcher's /protocol entry (imported here directly:
// this test is itself run by the dispatcher), its config value by value,
// and each action run on a minimal execution: a work folder written for
// the test, a package in a sources folder its packages manifest records, a map standing in for its main. No mrepo is built. Every action
// the config names must be run here: the last test fails when one was
// left out.
import test from '../../modules/node_modules/brittle/index.js'
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from '../../modules/node_modules/bare-fs/index.js'
import { join } from '../../modules/node_modules/bare-path/index.js'
import { tmpdir } from '../../modules/node_modules/bare-os/index.js'
import Bundle from '../../modules/node_modules/bare-bundle/index.js'
import * as mounted from '../../protocol.js'
import { schemaRead } from '../../modules/pear-full-square/mrepo-base-runtime/index.js'

const P = 'avro-registry'
const MANIFEST_AT = '/packages/manifest/1762732800000.json'
// what its main holds: its latest record's types, by URI
const heldIn = main => { const last = [...main.keys()].sort().at(-1); return last ? Object.keys(JSON.parse(main.get(last).toString()).value.types) : [] }
// An execution as an action sees it: its log, its steps, and its
// repository, here a map of what its main holds, and its packages manifest
// recording the sources folder.
const execution = (src, main = new Map()) => ({
  runtime: {},
  main,
  log: function (level, event, line) { if (typeof line !== 'string') throw new Error('not a log entry: a line'); (this.entries ??= []).push({ level, event, line }) },
  step: async function (event, line, fn) { const r = await fn(); (this.entries ??= []).push({ level: 'verbose', event, line: typeof line === 'function' ? line(r) : line }); return r },
  // its main's records and its packages manifest's record, by their topics
  select: async pattern => (pattern === '/packages/manifest/*' ? [[MANIFEST_AT, {}]] : [...main.keys()].filter(k => k.startsWith(pattern.slice(0, -1))).sort().map(k => [k, {}])),
  read: async path => (path === MANIFEST_AT ? Buffer.from(JSON.stringify({ topic: '/packages/manifest', key: null, offset: 1762732800000, headers: { valueType: 'haiccing/base-package-boot/package-manifest' }, value: { packages: [], sources: [`folder:${src}`], store: null } })) : main.get(path)),
  put: (path, bytes) => { main.set(path, Buffer.from(bytes)) },
  // a URI read logically, as exec.xpath answers (its XPathRequest): its
  // manifest's record or its main's, from the latest back, each its
  // contents on content()
  xpath: async function (uri) {
    const at = uri === 'packages/manifest/*' ? [MANIFEST_AT] : [...main.keys()].filter(k => k.startsWith(`/${uri.slice(0, -1)}`)).sort().reverse()
    return { metadata: () => ({ logical: { mode: 'logical' } }), take: async n => Promise.all(at.slice(0, n).map(async p => ({ at: p, kind: 'file', content: async () => JSON.parse((await this.read(p)).toString()) }))) }
  }
})
const ran = new Set()
// an action that wrote into the execution's log as it ran: every one must
const logged = new Set()
const act = async (name, exec, form) => {
  ran.add(name)
  const before = exec.entries?.length ?? 0
  try { return await mounted.actions[P][name](exec, form) } finally { if ((exec.entries?.length ?? 0) > before) logged.add(name) }
}

test('loaded as a runtime loads it: one protocol, avro-registry, its config and its actions', (t) => {
  t.alike(Object.keys(mounted.protocols), [P], 'the package provides the avro-registry protocol, and no other')
  t.alike(Object.keys(mounted.actions), [P])
  t.alike(Object.keys(mounted.actions[P]).sort(), Object.keys(mounted.protocols[P].actions).sort(), 'a function for every action configured, and no other')
})

test('its config, value by value', (t) => {
  const cfg = mounted.protocols[P]
  t.is(cfg.package, 'haiccing/base-component-avro-registry', 'the package that brings it')
  t.ok(cfg.description, 'its description')
  t.alike(Object.keys(cfg).sort(), ['actions', 'description', 'package'], 'nothing else: no default action, not behind a state')
  t.alike(Object.keys(cfg.actions), ['load', 'types', 'get'])
  t.alike(cfg.actions.load.uris, ['.'], 'load: the mrepo itself')
  t.alike(cfg.actions.types.uris, ['.'], 'types: the mrepo itself')
  t.alike(cfg.actions.get.uris, ['**'], 'get: any URI, the type\'s name written there')
  for (const [name, a] of Object.entries(cfg.actions)) {
    t.ok(a.description, `${name}: its description`)
    t.alike(Object.keys(a).sort(), ['description', 'uris'], `${name}: no arguments, no states, no target`)
  }
})

test('load, types, get: a package\'s type in the sources into the registry\'s main, checked as a contract; listed, read; one that is no contract and nothing is loaded', async (t) => {
  const work = mkdtempSync(join(tmpdir(), 'registry-mounted-'))
  const place = (name, files) => {
    const b = new Bundle()
    for (const [p, v] of Object.entries(files)) b.write(p, Buffer.from(JSON.stringify(v)))
    const org = name.split('/')[0]
    mkdirSync(join(work, org), { recursive: true })
    writeFileSync(join(work, `${name}.bundle`), b.toBuffer())
    const mf = join(work, org, 'manifest.json')
    const m = existsSync(mf) ? JSON.parse(readFileSync(mf, 'utf8')) : { packages: {} }
    m.packages[name] = { file: `${name}.bundle` }
    writeFileSync(mf, JSON.stringify(m))
  }
  try {
    const answer = { type: 'record', name: 'haiccing.base.answer', doc: 'An answer.', fields: [{ name: 'a', type: 'string', doc: 'what is answered' }] }
    place('haiccing/base', { '/types/answer.avsc': answer })
    place('haiccing/loose', { '/types/bare.avsc': { type: 'record', name: 'haiccing.loose.bare', fields: [] } })
    const exec = execution(work)
    await t.exception(act('load', exec, { protocol: P, action: 'load', uri: ['.'] }), /not loaded: 1 type file is no contract, of 2 in the sources \(strict: nothing loaded\)\nhaiccing\/loose\/bare: not documented throughout/, 'strict: one that is no contract, said')
    t.is(exec.main.size, 0, 'and nothing loaded')
    rmSync(join(work, 'haiccing', 'loose.bundle'))
    const mf = join(work, 'haiccing', 'manifest.json')
    const m = JSON.parse(readFileSync(mf, 'utf8')); delete m.packages['haiccing/loose']; writeFileSync(mf, JSON.stringify(m))
    t.is(await act('load', exec, { protocol: P, action: 'load', uri: ['.'] }), 'Loaded: the schema registry holds the 1 type of the 1 package in the sources, each a contract.\nIn its main: 1 added, 0 written again (the same schema, its descriptions edited), the rest as they were.', 'load: the type into its main, said')
    t.alike([exec.main.size, heldIn(exec.main), existsSync(join(work, 'mrepos'))], [1, ['haiccing/base/answer'], false], 'one record of its main, the types held by URI; no folder written')
    t.ok((await act('load', exec, { protocol: P, action: 'load', uri: ['.'] })).includes(': 0 added, 0 written again'), 'again: nothing written')
    place('haiccing/base', { '/types/answer.avsc': { ...answer, fields: [] } })
    await t.exception(act('load', exec, { protocol: P, action: 'load', uri: ['.'] }), /not loaded: 1 type changed under a URI the registry holds/, 'its schema changed in its package: refused, nothing loaded')
    t.is(await act('types', exec, { protocol: P, action: 'types', uri: ['.'] }), '1 type in the schema registry.\nhaiccing/base/answer', 'types: by URI')
    const one = await act('get', exec, { protocol: P, action: 'get', uri: ['main', 'haiccing/base/answer'] })
    t.ok(/^haiccing\/base\/answer: An answer\.\nIts fingerprint: [0-9a-f]{16}\.$/.test(one.message), 'get: what it is, its fingerprint')
    t.alike([one.attachments.map(a => [a.name, a.type]), JSON.parse(schemaRead(one.attachments[0].content).text)], [[['haiccing/base/answer', 'haiccing/base-component-avro-registry/schema']], answer], 'its schema attached by the registry\'s type, the wrapper built, as it is stored')
  } finally { rmSync(work, { recursive: true, force: true }) }
})

test('nothing forgotten: every action configured run here, each writing into the request\'s log', (t) => {
  t.alike([...ran].sort(), Object.keys(mounted.protocols[P].actions).sort(), 'every action run')
  t.alike([...logged].sort(), Object.keys(mounted.protocols[P].actions).sort(), 'each one logged as it ran')
})
