# `book-structure/v3` (draft)

A book is a first-level folder with its recognized local settings note. Local
settings notes at greater depths remain overrides, without becoming books.
Resolve global and local filenames exclusively through
[`settings-note-convention/v1`](../../settings-note-convention/v1/README.md).
This version defines no separate root record. An absent convention uses the
documented `index.md` names; malformed current records block dependent work.

Each property's owning contract defines its scope, inheritance, invalid and
empty-value behavior. This contract does not merge arbitrary frontmatter.

Quartz adapters prepare a separate build input before Markdown discovery. In
that copy, present the global settings note at root `index.md` and recognized
local notes at their folder's `index.md`. Builds never rename authored source.
Report all occupied destinations before copying and abort collisions without
partial output. Resolve links to staged notes, preserving aliases/fragments,
prose and code; report ambiguous references. Preserve authored content and
respect publication filters. A deeper local note does not create a book.

Consumers declare v3 only after implementing the neutral convention and these
staging/book rules. Versions 1 and 2 remain immutable historical contracts;
claiming v3 does not imply support for either old record format.
