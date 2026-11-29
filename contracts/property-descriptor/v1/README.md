# `property-descriptor/v1` (draft)

A descriptor is reviewed, data-only metadata for one portable frontmatter key.
It describes a contract, not arbitrary private plugin settings. See the
example in `providers/registry.json`. A descriptor remains usable without the
coordinator; the owning plugin keeps its own controls.

`owner` is exactly one contract ID and version. `id` uniquely identifies the
descriptor and `key` is the same canonical key in every allowed scope. Multiple
reviewed providers can implement that owner contract; they do not acquire
independent ownership of the key. Never infer compatibility from package
versions. Descriptor changes that alter meaning require a new owner contract
version and review.

The owner's entry in `catalog.json` declares its canonical frontmatter key,
scope, and read-only aliases. A verified descriptor must agree with that
declaration and reference the owner's schema at `#/properties/<key>`. Adding
this index metadata does not change a published specification's meaning.
Descriptor schema fixtures marked `validation: "schema"` test hypothetical
format shapes only; they do not assert that Exerciser supports those scopes
or aliases. Other descriptor fixtures check ownership as well as shape.

## Scope and values

| `scope`          | `inheritance`        | Meaning                                                                   |
| ---------------- | -------------------- | ------------------------------------------------------------------------- |
| `global`         | `none`               | Only the global settings note supplies this key.                          |
| `local`          | `none`               | Only an applicable local settings note supplies this key.                 |
| `both-inherited` | `replace` or `merge` | Use the same key at root and nested local notes.                          |
| `both-targeted`  | `targeted`           | Rules apply to their declared target, rather than inheriting as a scalar. |

`inheritanceRule` explains the precise resolution. `merge` requires a contract
defining its algorithm; the coordinator must not invent a generic merge.
`localKey` is intentionally unsupported. Legacy aliases belong in `aliases`
with scope, read-only migration status, and a conflict rule. If alias and
canonical values disagree, report the conflict; no background migration.

`valueSchema` references a schema or JSON Pointer inside this repository.
`missing`, `invalid`, and `empty` explicitly declare behavior; this does not
make an invalid value valid. `default` distinguishes a concrete value,
consumer-defined fallback, and absence of a default. A default value must
validate against `valueSchema`. Schema references cannot fetch remote content
or execute code. The owner specification remains authoritative for semantics
beyond JSON Schema.

## Permissions and presentation

Any compatible reader may read a property in its declared scope. Exactly one
selected active provider per host may own writes; a coordinator may edit on its
behalf only after an explicit user action, a read-before-write check, and
conflict feedback. Multiple installed providers need a visible selection, not
competing listeners. Providers on different hosts release independently.

`backgroundWrites` is either `forbidden` or `owner-only`; it does not grant a
coordinator background write permission. `defaultInsertion` is `never` or
`global-opt-in`. The latter may fill only missing root keys after opt-in. It
must never replace authored/invalid values or populate local notes. Loading a
descriptor or changing catalog order alone never writes frontmatter.

`description` is nonempty plain text of at most 50 whitespace-separated words.
It explains what the setting controls. No HTML, Markdown links, code, or
executable editor expressions are allowed. `editorHint` is a fixed enum;
unrecognized hints never become code. Schema-invalid descriptors are rejected,
not silently truncated. Source-slice YAML editors must preserve unrelated
keys, comments, block scalars, bodies, and line endings.

Upstream-owned grammars require a reviewed adapter contract and upstream
attribution before being registered. This descriptor format does not define
the Custom File Explorer Sorting grammar. Note-workflow keys are not verified
catalog settings until they have an owner contract, including timestamp and
legacy-alias semantics.
