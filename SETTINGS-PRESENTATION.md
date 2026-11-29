# Presenting portable settings

Presentation may use the existing property descriptors and reviewed registry
without adding branding fields to a portable value or changing its semantics.
This guidance introduces no new schema, write permission or support declaration.

Keep these facts separate:

- Association: a recognized Material Plugins setting.
- Presenter: the product supplying the labels or editor, such as Quartz Workspace
  Sync. Presentation does not make that product the feature owner.
- Owner: the descriptor's exact contract ID and version. For example, `panel`
  belongs to `book-appearance/v2`, with local scope; its appearance semantics are
  not owned by the coordinator.
- Implementations: provider names and hosts only from reviewed records matching
  both the descriptor ID and exact owner contract. A listing does not establish
  installation, active ownership, effective values, watch results or API access.

Keep association and presenter attribution readable without repeating a metadata
sentence beneath every value. Put description, declared scope, resolution rule,
owner contract and reviewed evidence in accessible details. Do not label stored
values as inherited/default/effective unless the owning resolver supplies that
information. Do not invent provider evidence for unpublished implementations.

Recognition must work at any authored position, including separated keys. A
presentation label must never visually group unrelated properties. Ordering is a
separate explicit preference/action; merely displaying metadata must not reorder
properties, complete defaults or rewrite notes. Invalid values and wrong-scope
keys receive distinct feedback instead of valid-setting labels. Respect
upstream-owned grammars: schema shape validation is not grammar validation.

Host presentations should preserve native editing, value width, keyboard focus,
theme contrast and open details across refreshes, and remove owned UI on unload.
These recommendations apply to global settings notes and sparse local notes.
