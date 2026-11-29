# Portable fixture conventions

Every corpus identifies its `contract` and contains uniquely named `cases`
with a Boolean `valid`. Existing corpora use direct `input` values.

The descriptor and provider corpora instead declare `base`, a package-relative
JSON file with an optional JSON Pointer. Deep-clone that base for each case,
then apply `changes` in order. Each change has an array `path` of literal
object keys/array indices and a `value` to assign. A `repeatWord` and `count`
pair generates that many space-separated words for boundary tests. No change
expression is executable code. The base registry contains only reviewed real
providers; hypothetical mutations remain fixtures.

Descriptor cases with `validation: "schema"` test the generic format only.
Their scope/alias mutations do not declare new Exerciser behavior. Other cases
also require agreement with the owner's catalog declaration, schema, and
default. `error`, when present, names the expected validation failure.

Registry cases may request these fixed `duplicate` mutations after changes:

- `property`: append a clone of the first property with its existing ID/key.
- `owner`: append that clone with ID `competing-descriptor` and owner
  `book-appearance/v2`, leaving its claimed key unchanged.
- `alias`: give the first property read-only global alias `old-preview-limit`
  with `conflict: report`, then append its original clone with ID
  `competing-descriptor` and canonical key `old-preview-limit`.
- `third-party`: append a clone of the first provider with ID
  `reviewed-example-provider`, classification `third-party`, repository
  `https://github.com/reviewed-example/preview-provider`, documentation at its
  pinned revision's `README.md`, and evidence at that revision's
  `src/config.ts`. Its note identifies it as synthetic. This is a hypothetical
  review fixture, never an installation recommendation.

The settings-note corpus also has `resolutionCases`: absent record fields mean
missing files, present `null` means malformed content, and `readErrors` records
unreadable/invalid-JSON sources. Expected results distinguish resolved names,
conflict, and error without silently choosing a path. `pathCases` substitute
only the last folder segment, revalidate the expanded basename, and use `null`
for an unsafe result. Host implementations must additionally test filesystem
access, custom configuration directories, symlinks, and UI feedback.

The settings-note corpus also has `writerCases`. `records` uses the same source
labels as resolution cases; `next` supplies the new global/local names.
`expectedTargets` lists the records changed by explicit Apply (`new`, then an
already-existing `legacy`). These cases change the selected names so they do
not prescribe a JSON formatting policy. Invalid/conflicting inputs must abort
without writing. Readers may ignore writer cases; writer implementations should
run them along with stale-preview, collision, and rollback tests in their host.
