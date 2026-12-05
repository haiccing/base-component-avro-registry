// The component as it is configured: what defines the schema registry's
// mrepo. Its list of packages and its hooks, value by value, read from the
// package's own files. No mrepo is built. Every hook file the component
// brings must be named here: the test fails when one was left out.
import test from '../../modules/node_modules/brittle/index.js'
import { readFileSync, readdirSync, existsSync } from '../../modules/node_modules/bare-fs/index.js'
import { join, dirname } from '../../modules/node_modules/bare-path/index.js'
import { fileURLToPath } from '../../modules/node_modules/bare-url/index.js'
import * as mounted from '../../protocol.js'

const pkg = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const json = (...p) => JSON.parse(readFileSync(join(pkg, ...p), 'utf8'))

// The hooks the component brings, as they are in its structure: a file a
// transition, by <transition>/<line>, each line's words.
const hooksDir = join(pkg, 'mrepo', 'runtime', 'hooks')
const brought = {}
for (const f of existsSync(hooksDir) ? readdirSync(hooksDir).sort() : []) readFileSync(join(hooksDir, f), 'utf8').split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('#')).forEach((l, i) => { brought[`${f.replace(/\.haicc$/, '')}/${i + 1}`] = l.split(/\s+/) })

const LIST = [
  'haiccing/base-package-runtime',
  'haiccing/base-package-protocol',
  'haiccing/base-package-info',
  'haiccing/base-package-help',
  'haiccing/base-package-haici',
  'haiccing/base-component-avro-registry'
]
// Each hook named here with its command: what the registry offers from its
// boot; its commission, its type data loaded (strictly: a type file that is
// no contract fails the deploy), its info built.
const HOOKS = {
  'boot/1': ['protocol/activate', '.', 'avro-registry'],
  'boot/2': ['protocol/activate', '.', 'haici'],
  'boot/3': ['protocol/activate', '.', 'help'],
  'boot/4': ['protocol/activate', '.', 'info'],
  'boot/5': ['protocol/activate', '.', 'runtime'],
  'commission/1': ['avro-registry/load'],
  'commission/2': ['info/extract']
}

test('its list of packages, in deploy order, itself last', (t) => {
  t.alike(json('mrepo', 'packages', '.layer.json').packages, LIST, 'the runtime, the protocol protocol, info, help, haici, the component')
})

test('its hooks, file by file, line by line; no service', (t) => {
  t.alike(brought, HOOKS, 'each hook file, its transition, each line its command; none that is not named here')
  t.is(existsSync(join(pkg, 'mrepo', 'runtime', 'service-state')), false, 'no service state topic: not service-managed, it answers as soon as its commission is done')
  t.ok(mounted.protocols['avro-registry'].actions[HOOKS['commission/1'][0].split('/')[1]], 'its commission\'s first line: an action of its own protocol')
  t.alike(Object.entries(HOOKS).filter(([n]) => n.startsWith('boot/')).map(([, c]) => c[2]), ['avro-registry', 'haici', 'help', 'info', 'runtime'], 'activated at boot: its own protocol, haici, help, info, runtime')
})
