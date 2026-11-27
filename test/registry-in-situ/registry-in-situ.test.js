// The schema registry where it is deployed: what it would load, checked
// against the install's store, and its own layers. Run by runtime run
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
import { storeOf, placed, carried, contracts } from '../../modules/pear-full-square/mrepo-base-avro-registry/index.js'

const env = n => (os.hasEnv(n) ? os.getEnv(n) : null)
const [MREPO, SITU] = ['MREPO', 'SITU'].map(env)
// The install's work folder: above the mrepos' folder this mrepo is in.
const MARK = '/mrepos/'
const work = MREPO && MREPO.includes(MARK) ? MREPO.slice(0, MREPO.lastIndexOf(MARK)) : null

test('in the install: the registry at its fixed position, its layers there; every type the placed packages declare a contract, what its load takes', { skip: !work || !SITU }, (t) => {
  t.alike([MREPO.slice(MREPO.lastIndexOf(MARK) + MARK.length), existsSync(join(MREPO, '.git'))], ['local/avro-registry', true], 'this mrepo is the registry: its fixed position, its repository there')
  const { layers } = JSON.parse(readFileSync(SITU, 'utf8'))
  t.ok(['main', 'avro'].every(l => layers.includes(l)), 'its layers: main, where its type data is, and avro, what its own runtime checks by')
  t.alike(Object.keys(mounted.protocols['avro-registry'].actions), ['load', 'types', 'get'], 'its protocol, as mounted here')
  const store = storeOf(work)
  const packages = placed(store)
  t.ok(packages.includes('haiccing/base-component-avro-registry'), 'the store: this component placed in it')
  const declared = packages.flatMap(pkg => carried({ store, pkg }))
  const checked = contracts(declared)
  t.alike([checked.problems, checked.types.length], [[], declared.length], `every type the placed packages declare is a contract (${declared.length}): what its load takes, strictly`)
  t.ok(['record', 'request', 'attachment'].every(n => declared.some(d => d.uri === `haiccing/base-package-runtime/${n}`)), 'the runtime\'s three among them')
})
