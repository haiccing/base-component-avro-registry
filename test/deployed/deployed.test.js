// The schema registry deployed, in an install of the test's own: floating,
// away from any platform there is. A work folder in the temporary folder,
// the boot run from the sources (SOURCES: the boot component's bundle and
// the packages'), which deploys the registry as its fixture; then the
// registry asked for real, by requests dropped as the haicc command drops
// them, and its repository read. Its runtimes stopped, the folder removed.
// Skipped without the sources.
import test from '../../modules/node_modules/brittle/index.js'
import process from '../../modules/node_modules/bare-process/index.js'
import { spawnSync } from '../../modules/node_modules/bare-subprocess/index.js'
import fs, { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync, existsSync } from '../../modules/node_modules/bare-fs/index.js'
import { join, dirname, resolve } from '../../modules/node_modules/bare-path/index.js'
import os, { tmpdir } from '../../modules/node_modules/bare-os/index.js'
import { fileURLToPath } from '../../modules/node_modules/bare-url/index.js'
import Bundle from '../../modules/node_modules/bare-bundle/index.js'
import { openRepo, p2pgitBackend } from '../../modules/pear-full-square/mycelium-git/index.js'
import { asked, drop, layer, streamOf, OUTBOX_LAYER } from '../../modules/pear-full-square/mrepo-base-request/index.js'
import { nameOf, latest } from '../../modules/pear-full-square/mycelium-topic-folder/index.js'
import { ask, viewOf, start, commissioned } from '../../modules/pear-full-square/mrepo-base-runtime/index.js'
import { available, carried, contracts } from '../../modules/pear-full-square/mrepo-base-avro-registry/index.js'
import { schemaRead } from '../../modules/pear-full-square/mrepo-base-runtime/index.js'

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const wait = ms => new Promise(resolve => setTimeout(resolve, ms))
const alive = pid => spawnSync('kill', ['-0', String(pid)], { stdio: 'ignore' }).status === 0
const SOURCES = resolve(process.env.SOURCES || join(pkg, '..', '..', 'sources'))
const BOOT = join(SOURCES, 'haiccing', 'base-component-boot.bundle')
const have = existsSync(BOOT) && existsSync(join(SOURCES, 'haiccing', 'base-component-avro-registry.bundle'))

// A package in the test's own sources folder, the boot's second: a bundle
// of the test's own, its type files given, named in its organisation's
// manifest.json; removed: taken out of it.
function place (src, name, files) {
  const b = new Bundle()
  for (const [p, v] of Object.entries(files)) b.write(p, Buffer.from(JSON.stringify(v)))
  const org = name.split('/')[0]
  mkdirSync(join(src, org), { recursive: true })
  writeFileSync(join(src, `${name}.bundle`), b.toBuffer())
  const mf = join(src, org, 'manifest.json')
  const m = existsSync(mf) ? JSON.parse(readFileSync(mf, 'utf8')) : { packages: {} }
  m.packages[name] = { file: `${name}.bundle` }
  writeFileSync(mf, JSON.stringify(m))
}
function unplace (src, name) {
  rmSync(join(src, `${name}.bundle`))
  const mf = join(src, name.split('/')[0], 'manifest.json')
  const m = JSON.parse(readFileSync(mf, 'utf8')); delete m.packages[name]; writeFileSync(mf, JSON.stringify(m))
}
const EXTRA = { type: 'record', name: 'haiccing.testExtra.note', doc: 'A note, the test\'s own.', fields: [{ name: 'text', type: 'string', doc: 'what it says' }] }

test('the registry deployed by a boot of the test\'s own: its main loaded from the sources, every type a contract; asked by requests, its main read through exec.xpath; a package in the sources since loaded, one that is no contract and a changed type refused', { timeout: 240000, skip: !have }, async (t) => {
  const work = mkdtempSync(join(tmpdir(), 'registry-deployed-'))
  // a second sources folder of the test's own, after the platform's
  const extra = mkdtempSync(join(tmpdir(), 'registry-sources-'))
  const boot = viewOf(work, 'boot')
  const registry = viewOf(work, 'local/avro-registry')
  try {
    const r = spawnSync(os.execPath(), [BOOT, `--work=${work}`, `--sources=folder:${SOURCES}`, `--sources=folder:${extra}`], { stdio: ['ignore', 'pipe', 'pipe'] })
    t.is(r.status, 0, `the boot, from the sources: done ${r.stderr.toString()}`)
    const repo = openRepo(p2pgitBackend(join(boot, '.git'), { fs }))
    // A request as the haicc command drops one, at the boot mrepo; its
    // answer read from its outbox under its offset. The first waits behind
    // the boot hook, the registry's deploy in it.
    const typed = async (line, tries = 900) => {
      const offset = drop(boot, asked(line, { from: 'terminal', to: 'local/boot', reply: '/haicc/terminal' }))
      let v = null
      for (let i = 0; i < tries && !v; i++) { v = await layer({ repo }, OUTBOX_LAYER).read(nameOf(offset)).then(x => x.value, () => null); if (!v) await wait(100) }
      return v?.returned ?? null
    }
    const listed = await typed('haicc avro-registry avro-registry/types')
    const rs = await ask({ repo: registry, op: 'status' })
    t.alike([rs?.repository.uri, existsSync(join(registry, '.git'))], ['local/avro-registry', true], 'deployed by the boot\'s hook, at its fixed position, its runtime running')

    // its main, read in its repository: every type the sources' packages declare, each its package's bytes
    const rrepo = openRepo(p2pgitBackend(join(registry, '.git'), { fs }))
    // (one topic, its latest record the types held by URI, at any depth: a declared variant one part more)
    const inMain = async () => Object.fromEntries(Object.entries((await latest(rrepo, '/main'))?.value?.types ?? {}).map(([uri, { text }]) => [uri, Buffer.from(text)]))
    const declared = available([SOURCES, extra]).flatMap(p => carried(p))
    const first = await inMain()
    t.ok(declared.length >= 3 && declared.every(d => first[d.uri]?.equals(d.bytes)), `its main: the types held, its topic's latest record, a type by its URI, for every type the packages in the sources declare (not only those placed), each its package's text (${declared.length})`)
    t.alike(JSON.parse((await rrepo.read('/avro/variants/main.json')).toString()), { type: 'haiccing/base-component-avro-registry/held-types/record' }, 'its main\'s variant, laid by this component: held-types/record')
    t.alike(Object.keys(first).sort(), declared.map(d => d.uri).sort(), 'and nothing else in it')
    t.absent(existsSync(join(registry, 'main')), 'no folder of its main on disk: its type data is its repository\'s')

    t.alike([(await latest(rrepo, '/avro/types')), JSON.parse((await rrepo.read('/avro/variants/haicc/inbox.json')).toString())], [null, { type: 'haiccing/base-package-runtime/request/stream/record' }], 'its own avro layer: no types laid in (nothing preloaded), the runtime\'s variants, as every mrepo\'s: the inbox\'s a record carrying a request')
    t.ok(declared.some(d => d.uri === 'haiccing/base-component-avro-registry/schema'), 'its own type among them: the schema it attaches, gathered as any package\'s')

    // asked, by requests sent on to it
    t.alike([listed?.status, listed?.message.split('\n')], ['done', [`${declared.length} types in the schema registry.`, ...declared.map(d => d.uri).sort()]], 'avro-registry/types: what it holds, by URI')
    const one = await typed('haicc avro-registry avro-registry/get haiccing/base-package-runtime/request')
    const print = contracts(declared).types.find(c => c.uri === 'haiccing/base-package-runtime/request').fingerprint
    t.alike([one?.status, one?.message.split('\n'), one?.attachments.map(a => [a.name, a.type, a.at])], ['done', [`haiccing/base-package-runtime/request: ${JSON.parse(first['haiccing/base-package-runtime/request'].toString()).doc}`, `Its fingerprint: ${print}.`], [['haiccing/base-package-runtime/request', 'haiccing/base-component-avro-registry/schema', null]]], 'avro-registry/get: the request, what it is, its fingerprint the type\'s; its schema attached by the registry\'s type, the wrapper back through the boot mrepo')
    // (its content: the schema type's binary, a record of one string, read by the runtime's fixed reader; the same text as the file in its main)
    t.is(schemaRead(one?.attachments[0].content ?? '').text, first['haiccing/base-package-runtime/request'].toString(), 'its content read by the fixed reader: the schema\'s text, the same as the file in its main')
    const none = await typed('haicc avro-registry avro-registry/get haiccing/base-package-runtime/nope')
    t.alike([none?.status, none?.message.split('\n')[1].split(' (')[0]], ['failed', 'unknown type: haiccing/base-package-runtime/nope'], 'one it does not hold: failed, said')
    // its actions' reads of its main through exec.xpath (base-docs-xpath,
    // "Where it holds"): each an XPathRequest in its XPath log, by its
    // layer and query (its load at commission, types and get above)
    const log = streamOf(join(registry, 'xpath', 'log'))
    const reads = new Set(log.list({ ascending: true }).map(o => `${log.read(o).value.layer} ${log.read(o).value.query}`))
    t.ok(reads.has('main *') && reads.has('packages manifest/*'), `its main and its manifest read through exec.xpath, in its XPath log: ${[...reads].sort().join('; ')}`)
    const again = await typed('haicc avro-registry avro-registry/load')
    t.alike([again?.status, again?.message.split('\n')[1]], ['done', 'In its main: 0 added, 0 written again (the same schema, its descriptions edited), the rest as they were.'], 'avro-registry/load again: nothing to write, its commission loaded it')

    // its runtime restarted: its commission runs again, its load adds nothing
    t.ok((await ask({ repo: registry, op: 'stop' }))?.stopping, 'its runtime asked to stop')
    for (let i = 0; i < 100 && alive(rs.pid); i++) await wait(100)
    const back = await start({ repo: registry })
    t.ok(back?.pid && back.pid !== rs.pid, 'started again, from its own packages')
    t.alike(await commissioned({ repo: registry }), { state: 'done' }, 'its commission run again: done')
    const loads = []
    for (const n of await layer({ repo: rrepo }, 'request/done').list()) { const v = (await layer({ repo: rrepo }, 'request/done').read(n)).value; if (v.command === 'avro-registry/load' && v.reply === null) loads.push(v.returned.message.split('\n')[1]) }
    t.alike(loads, ['In its main: ' + declared.length + ' added, 0 written again (the same schema, its descriptions edited), the rest as they were.', 'In its main: 0 added, 0 written again (the same schema, its descriptions edited), the rest as they were.'], 'its commission\'s load, twice: at its deploy everything added, at its restart nothing')

    // a package in the sources since: loaded as a difference
    place(extra, 'haiccing/test-extra', { '/types/note.avsc': EXTRA })
    const more = await typed('haicc avro-registry avro-registry/load')
    t.alike([more?.status, more?.message.split('\n')[1], (await inMain())['haiccing/test-extra/note'] !== undefined], ['done', 'In its main: 1 added, 0 written again (the same schema, its descriptions edited), the rest as they were.', true], 'a package in the sources since: its type added, the rest as they were')
    // strict: one that is no contract, nothing loaded
    place(extra, 'haiccing/test-loose', { '/types/bare.avsc': { type: 'record', name: 'haiccing.testLoose.bare', fields: [] } })
    const strict = await typed('haicc avro-registry avro-registry/load')
    t.alike([strict?.status, strict?.message.split('\n').slice(1, 3)], ['failed', ['not loaded: 1 type file is no contract, of ' + (declared.length + 2) + ' in the sources (strict: nothing loaded)', 'haiccing/test-loose/bare: not documented throughout (a doc on the type and on every field, all the way down)']], 'a type file that is no contract: failed, said, strict')
    unplace(extra, 'haiccing/test-loose')
    // a schema never changes: another fingerprint under a URI it holds, refused
    place(extra, 'haiccing/test-extra', { '/types/note.avsc': { ...EXTRA, fields: [...EXTRA.fields, { name: 'more', type: 'long', doc: 'one more' }] } })
    const changed = await typed('haicc avro-registry avro-registry/load')
    t.alike([changed?.status, changed?.message.split('\n')[1], JSON.parse((await inMain())['haiccing/test-extra/note'].toString()).fields.length], ['failed', 'not loaded: 1 type changed under a URI the registry holds (a schema never changes; strict: nothing loaded)', 1], 'its schema changed in its package: refused, what it held as it was')
    // its descriptions alone edited: the same schema, written again
    place(extra, 'haiccing/test-extra', { '/types/note.avsc': { ...EXTRA, doc: 'A note, said better.' } })
    const said = await typed('haicc avro-registry avro-registry/load')
    t.alike([said?.status, said?.message.split('\n')[1], JSON.parse((await inMain())['haiccing/test-extra/note'].toString()).doc], ['done', 'In its main: 0 added, 1 written again (the same schema, its descriptions edited), the rest as they were.', 'A note, said better.'], 'its description edited: the same fingerprint, written again')
  } finally {
    // whatever happened: its runtimes stopped (the registry's, the boot's), then its folder removed
    for (const d of [registry, boot]) {
      const s = await ask({ repo: d, op: 'status' }).catch(() => null)
      if (!s?.pid) continue
      await ask({ repo: d, op: 'stop' }).catch(() => null)
      for (let i = 0; i < 100 && alive(s.pid); i++) await wait(100)
      if (alive(s.pid)) { try { os.kill(s.pid, 'SIGTERM') } catch {} }
      t.absent(alive(s.pid), `nothing left running: ${d.slice(work.length + 1)}`)
    }
    for (const f of [work, extra]) rmSync(f, { recursive: true, force: true })
  }
})
