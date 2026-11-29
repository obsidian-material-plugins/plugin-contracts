# `exercise-fence/v2`

Draft selected for local consumer verification; publication is separate.

An `exercise` Markdown fence places one exercise viewer with a labelled file
selector. `exercise` is required and names one direct child of
`assets/exercises`. `entrypoint` is an optional safe project-relative initial
file; `word-wrap` is an optional boolean that defaults to `true`. These are the
only accepted fields. Invalid fields or values reject the fence visibly.

Exercise names begin with an ASCII letter, digit, or underscore and may then
contain letters, digits, dots, underscores, and hyphens. Leading dots, absolute
paths, separators, empty path segments, and traversal are invalid.

Changing the selected file preserves the project, its inclusion rules, and its
authored metadata. This contract grants no execution or filesystem permission.
