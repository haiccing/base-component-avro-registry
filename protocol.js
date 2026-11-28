// base-component-avro-registry's protocol: avro-registry, the schema
// registry's type data. Linked into the registry's mrepo, its config is
// loaded by the runtime and its actions run. The config is the package's;
// the work is mrepo-base-avro-registry's.
import { load, types, get } from './modules/pear-full-square/mrepo-base-avro-registry/index.js'

export const protocols = {
  'avro-registry': {
    package: 'haiccing/base-component-avro-registry',
    description: 'The schema registry\'s type data: the core types the packages in the install\'s sources declare, each checked as a contract, in its main; loaded strictly, listed, read.',
    actions: {
      load: { uris: ['.'], description: 'Its type data built from the install\'s sources (the folders its packages manifest records): every type file their packages carry checked as a contract (a schema, named by its URI, documented throughout, what it names known), then committed into its main. Strict: one that is no contract, or one changed under a URI it holds (another fingerprint), and nothing is loaded, each said. Again: what is missing added.' },
      types: { uris: ['.'], description: 'The types the registry holds, by URI, read only.' },
      get: { uris: ['**'], description: 'One type, named by its URI where the URI is: what it is, its fingerprint, its schema as it is stored.' }
    }
  }
}

export const actions = {
  'avro-registry': { load, types, get }
}
