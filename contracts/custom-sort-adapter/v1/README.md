# `custom-sort-adapter/v1` (draft)

This is a discovery/settings adapter for SebastianMC's Custom File Explorer
Sorting grammar. The grammar belongs to its upstream author; this contract does
not copy, rename, or redefine it. The reviewed baseline is upstream revision
`6100b0c664988b08460c0b7312f77d98770fe3fa` (3.2.0). Quartz maps that parser to
its own navigation data and declares `navigation-sorting/v1` separately.

`sorting-spec` is a multiline string. It may occur in root or local settings
notes, but rules target folders using upstream precedence. It is not scalar
inheritance and must not be merged or copied down the folder tree. There is no
inserted default or organization alias. A missing value supplies no rules. An
empty string is an explicitly empty program, not a promise of successful parsing:
upstream Obsidian may suspend sorting if no valid rules remain. Readers retain
their own empty-program behavior; an editor must not present clearing the value
as a guaranteed no-op.
The schema checks the value's shape; only the pinned upstream parser can check
grammar. Discovery must not claim that a string passing schema validation is a
successfully parsed sorting program.

Obsidian's upstream plugin reads designated `sortspec.md` files, folder-name
notes, and its configured additional/index-note names. To use `index.md` or a
custom settings-note name, configure the upstream plugin's own source-note
settings. It does not implement the neutral filename-record reader or this
organization's live companion API. Different root/local filenames may require
upstream's additional source path. Discovery never rewrites those private settings.

The Quartz adapter reads its configured `specProperty` (default `sorting-spec`)
from processed Markdown. It rejects non-string values and malformed grammar
during builds; upstream Obsidian ignores non-string values while scanning and
reports parsing failures through its own UI. Both retain their own runtime
behavior and controls. Hidden sorting items affect navigation, not publication.

One active writer may explicitly edit the scalar, preserving unrelated source.
Neither reviewed reader performs background writes to this property. A
coordinator may reorder the complete source slice but never format its grammar,
insert a default, change targets, or enable a provider automatically.

The portable fixtures test adapter value shape. Consumers retain their own
parser conformance, source-selection, target-precedence, invalid-grammar, and
host-mapping tests against the recorded upstream revision.
