// The package's protocol as it is mounted: its protocol.js, what a runtime
// loads through the dispatcher's /protocol entry (imported here directly:
// this test is itself run by the dispatcher), its config value by value,
// and each action run on a minimal execution: a work folder written for
// the test, a package placed in its store, a map standing in for its main. No mrepo is built. Every action
// the config names must be run here: the last test fails when one was
// left out.
import test from '../../modules/node_modules/brittle/index.js'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync } from '../../modules/node_modules/bare-fs/index.js'
import { join } from '../../modules/node_modules/bare-path/index.js'
import { tmpdir } from '../../modules/node_modules/bare-os/index.js'
import Bundle from '../../modules/node_modules/bare-bundle/index.js'
import * as mounted from '../../protocol.js'

const P = 'avro-registry'
// An execution as an action sees it: its work folder, its log, its steps,
// and its repository, here a map of what its main holds.
const execution = (work, main = new Map()) => ({
  runtime: { work },
  main,
  log: function (level, event, line) { if (typeof line !== 'string') throw new Error('not a log entry: a line'); (this.entries ??= []).push({ level, event, line }) },
  step: async function (event, line, fn) { const r = await fn(); (this.entries ??= []).push({ level: 'verbose', event, line: typeof line === 'function' ? line(r) : line }); return r },
  select: async () => [...main.keys()].sort().map(k => [k, {}]),
  read: async path => main.get(path),
  put: (path, bytes) => { main.set(path, Buffer.from(bytes)) }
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

test('load, types, get: a placed package\'s type into the registry\'s main, checked as a contract; listed, read; one that is no contract and nothing is loaded', async (t) => {
  const work = mkdtempSync(join(tmpdir(), 'registry-mounted-'))
  const place = (name, files) => {
    const b = new Bundle()
    for (const [p, v] of Object.entries(files)) b.write(p, Buffer.from(JSON.stringify(v)))
    mkdirSync(join(work, 'packages', name, '..'), { recursive: true })
    writeFileSync(join(work, 'packages', `${name}.bundle`), b.toBuffer())
  }
  try {
    const answer = { type: 'record', name: 'haiccing.base.answer', doc: 'An answer.', fields: [{ name: 'a', type: 'string', doc: 'what is answered' }] }
    place('haiccing/base', { '/types/answer.avsc': answer })
    place('haiccing/loose', { '/types/bare.avsc': { type: 'record', name: 'haiccing.loose.bare', fields: [] } })
    const exec = execution(work)
    await t.exception(act('load', exec, { protocol: P, action: 'load', uri: ['.'] }), /not loaded: 1 type file is no contract, of 2 in the store \(strict: nothing loaded\)\nhaiccing\/loose\/bare: not documented throughout/, 'strict: one that is no contract, said')
    t.is(exec.main.size, 0, 'and nothing loaded')
    rmSync(join(work, 'packages', 'haiccing', 'loose.bundle'))
    t.is(await act('load', exec, { protocol: P, action: 'load', uri: ['.'] }), 'Loaded: the schema registry holds the 1 type of the 1 package in the store, each a contract.\nIn its main: 1 added, 0 written again (the same schema, its descriptions edited), the rest as they were.', 'load: the type into its main, said')
    t.alike([[...exec.main.keys()], existsSync(join(work, 'mrepos'))], [['/main/haiccing/base/answer.avsc'], false], 'a file a type at its URI in its main; no folder written')
    t.ok((await act('load', exec, { protocol: P, action: 'load', uri: ['.'] })).includes(': 0 added, 0 written again'), 'again: nothing written')
    place('haiccing/base', { '/types/answer.avsc': { ...answer, fields: [] } })
    await t.exception(act('load', exec, { protocol: P, action: 'load', uri: ['.'] }), /not loaded: 1 type changed under a URI the registry holds/, 'its schema changed in its package: refused, nothing loaded')
    t.is(await act('types', exec, { protocol: P, action: 'types', uri: ['.'] }), '1 type in the schema registry.\nhaiccing/base/answer', 'types: by URI')
    const one = await act('get', exec, { protocol: P, action: 'get', uri: ['main', 'haiccing/base/answer'] })
    t.ok(/^haiccing\/base\/answer: An answer\.\nIts fingerprint: [0-9a-f]{16}\.$/.test(one.message), 'get: what it is, its fingerprint')
    t.alike([one.attachments.map(a => [a.name, a.type]), JSON.parse(one.attachments[0].value)], [[['haiccing/base/answer', 'avro/string']], answer], 'its schema attached, a text, as it is stored')
  } finally { rmSync(work, { recursive: true, force: true }) }
})

test('nothing forgotten: every action configured run here, each writing into the request\'s log', (t) => {
  t.alike([...ran].sort(), Object.keys(mounted.protocols[P].actions).sort(), 'every action run')
  t.alike([...logged].sort(), Object.keys(mounted.protocols[P].actions).sort(), 'each one logged as it ran')
})
