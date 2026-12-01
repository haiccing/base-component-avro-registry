// The schema registry where it is deployed: what it would load, checked
// against the install's sources (as its packages manifest records them,
// handed over in SITU), and its own layers. Run by runtime run
// (/packages/haiccing/base-component-avro-registry/test/registry-in-situ),
// which names the mrepo (MREPO, its folder) and hands over its state (SITU:
// a file, its layers among it); skipped without them. A validation test:
// it reads only. What its main holds is asked of the running registry by
// its actions in the component's deployed test: a unit here does not open the
// repository its runtime holds.
import test from '../../modules/node_modules/brittle/index.js'
import { existsSync, readFileSync } from '../../modules/node_modules/bare-fs/index.js'
import { join } from '../../modules/node_modules/bare-path/index.js'
import os from '../../modules/node_modules/bare-os/index.js'
import * as mounted from '../../protocol.js'
import { available, carried, contracts } from '../../modules/pear-full-square/mrepo-base-avro-registry/index.js'

const env = n => (os.hasEnv(n) ? os.getEnv(n) : null)
const [MREPO, SITU] = ['MREPO', 'SITU'].map(env)
const MARK = '/mrepos/'

test('in the install: the registry at its fixed position, its layers there; every type the packages in the sources declare a contract, what its load takes', { skip: !MREPO || !MREPO.includes(MARK) || !SITU }, (t) => {
  t.alike([MREPO.slice(MREPO.lastIndexOf(MARK) + MARK.length), existsSync(join(MREPO, '.git'))], ['local/avro-registry', true], 'this mrepo is the registry: its fixed position, its repository there')
  const { layers, sources = [] } = JSON.parse(readFileSync(SITU, 'utf8'))
  t.ok(['main', 'avro'].every(l => layers.includes(l)), 'its layers: main, where its type data is, and avro, its register of the types and variants it uses')
  t.alike(Object.keys(mounted.protocols['avro-registry'].actions), ['load', 'types', 'get'], 'its protocol, as mounted here')
  const folders = sources.filter(s => s.startsWith('folder:')).map(s => s.slice('folder:'.length))
  t.ok(folders.length > 0, `the sources its packages manifest records: ${folders.join(', ')}`)
  const packages = available(folders)
  t.ok(packages.some(p => p.pkg === 'haiccing/base-component-avro-registry'), 'the sources: this component among their packages')
  const declared = packages.flatMap(p => carried(p))
  const checked = contracts(declared)
  t.alike([checked.problems, checked.types.length], [[], declared.length], `every type the packages in the sources declare is a contract (${declared.length}): what its load takes, strictly`)
  t.ok(['record', 'json', 'value-type/json', 'request', 'attachment', 'variant', 'identity', 'script'].every(n => declared.some(d => d.uri === `haiccing/base-package-runtime/${n}`)), 'the runtime\'s types among them')
  t.ok(declared.some(d => d.uri === 'haiccing/base-package-runtime/hook/script'), 'a type at depth among them: hook/script, a declared variant, gathered by its URI')
  // (another package's types where it is in the sources: an install's
  // sources hold what it needs, the service package not always among them)
  const service = packages.some(p => p.pkg === 'haiccing/base-package-service')
  t.is(declared.some(d => d.uri === 'haiccing/base-package-service/service-state'), service, `the service package's type among them where the service package is in the sources (${service ? 'here' : 'not here'})`)
  t.ok(declared.some(d => d.uri === 'haiccing/base-component-avro-registry/schema'), 'its own type among them: the schema it attaches, gathered as any package\'s')
})
