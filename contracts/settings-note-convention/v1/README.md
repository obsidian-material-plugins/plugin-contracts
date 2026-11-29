# `settings-note-convention/v1` (draft)

This host-neutral contract discovers the existing global settings note and
optional local settings notes. It does not store the settings themselves or
require a coordinator plugin. Book Settings is the sole filename editor;
other plugins consume this record read-only. Published `book-structure/v2`
remains unchanged; current book structure/staging uses `book-structure/v3`.

## Record and location

The record is `plugin-settings.json` inside the vault's Obsidian configuration
directory, normally `.obsidian/plugin-settings.json`:

```json
{
  "contract": "settings-note-convention/v1",
  "globalNote": "overview.md",
  "localNotePattern": "{{folder_name}}.md"
}
```

Obsidian readers obtain the configuration directory from `Vault.configDir`;
they must not assume it is `.obsidian`. Quartz readers default to
`.obsidian/plugin-settings.json` relative to the authored content root and
offer an explicit content-relative record-path option for other configuration
directories. They read the record before content discovery, even when hidden
files are excluded from publishing. The record is configuration, never a
published page. Do not search arbitrary folders or read outside the content
root to discover it. A path override must stay inside that root after resolving
symlinks; reject traversal, absolute paths, and inaccessible targets.

This is one small configuration record, not a second global settings note.
Users choosing the default `index.md` names need no record at all. Readers
never create it on load. A standalone plugin may offer a filename editor or
document this manual record format. The settings notes keep their frontmatter
and note bodies; this contract does not move their values into JSON.

## Resolution and explicit writes

Read only the configured current record. Missing means `index.md` global/local
names with an explicit default source. A valid record selects both exact names.
Any present malformed, unsupported or unreadable record reports its path and
selects no note. Pause dependent operations; unrelated features may continue.
Validate both fields even in a global-only consumer. Compare names exactly,
without case folding or Unicode normalization. Old root records are inert;
never probe, compare, synchronize or remove them.

The editor previews every affected existing source-note rename and the current
record write together. Check collisions, source identities and changed inputs
again before Apply; preserve unrelated note content. Roll back only unchanged
owned bytes and report incomplete restoration. Use the independent filename
transaction gate while renaming. Loading never creates, repairs or writes a
record. With no record and both names `index.md`, an explicit no-op creates
nothing. An existing current record can be updated back to the default names.
Portable `writerCases` specify targets without prescribing JSON whitespace.
Verify matching current readers before using a changed writer in a host.

## Names and inheritance

`globalNote` is a fixed Markdown basename at the vault root, resolved when a
user chooses it. It does not change when the vault directory is renamed.
`localNotePattern` is a Markdown basename inside each folder at any depth and
may contain one `{{folder_name}}` token. Substitute the folder's literal name
once, then validate the resulting basename again. Tokens in `globalNote`,
unknown tokens, repeated tokens, separators, traversal, control characters,
Windows device names, trailing stem dots/spaces, and extensions other than
lowercase `.md` are invalid. Never substitute an entire folder path.

For `Courses/Week 1`, the example selects root `overview.md`, optional
`Courses/Courses.md`, and optional `Courses/Week 1/Week 1.md`. Missing local
notes are normal; readers do not create them. An unsafe expanded folder name
is an error for that folder, never a reason to escape or invent another path.

The property owner's contract defines scope and value semantics. For an
inherited property, inspect the nearest applicable local note, its ancestors,
then the global note. Missing local keys inherit; explicit invalid and empty
values follow that property's descriptor. Global-only keys ignore local
occurrences. Targeted rules apply to their declared folder rather than
inheriting as a scalar. This convention does not grant ownership of arbitrary
frontmatter keys or define a universal merge algorithm.

Quartz route staging remains the responsibility of `book-structure/v3` and its
adapters. Discovering a note is independent of rendering books or renaming
authored source files.
