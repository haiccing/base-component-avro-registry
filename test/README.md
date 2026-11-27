# test/

The schema registry's tests: `mounted`, `configured`, `deployed` and `registry-in-situ`, its own, and the generic ones.

The generic ones come with the template: `info`, `code`, `mrepo`,
`package`, `modules`, `info-in-situ`, `mrepo-in-situ`.

## Links

- [mounted](mounted/)
- [configured](configured/)
- [deployed](deployed/)
- [registry-in-situ](registry-in-situ/)
- [info](info/)
- [code](code/)
- [mrepo](mrepo/)
- [package](package/)
- [modules](modules/)
- [info-in-situ](info-in-situ/)
- [mrepo-in-situ](mrepo-in-situ/)

## Sets

| set | tests |
|---|---|
| `validate` | `mounted`, `configured`, `deployed` (an install of its own, from the sources), `info`, `code`, `mrepo`, `package` |
| `validate-in-situ` | `registry-in-situ`, `info-in-situ`, `mrepo-in-situ`: run in the running registry with `runtime run`; what the platform runs to check the component where it is installed |
| `full` | `mounted`, `configured`, `deployed`, `info`, `code`, `mrepo`, `package`, `modules` |
