# test/configured/

The component's own test: what defines the schema registry's mrepo, its list and its hooks, without an mrepo.

## What it checks

- **Its list**: the packages in deploy order, the component last.
- **Its hooks, file by file**: each with its transition and its command:
  `boot`, the activations only (`avro-registry`, `info`, `runtime`);
  `commission`, its type data loaded, its info built. A hook file not
  named in the test fails it.
- **No service**: no service state topic (`runtime/service-state`); it answers as soon as its
  commission is done.

## Not here

The component deployed as a running mrepo: its validation test,
`registry-in-situ`, and the `haicc` command's end to end test.
