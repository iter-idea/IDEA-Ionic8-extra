# IDEAAIChipComponent

An AI function's request in a chip, where a page has little room (e.g. a toolbar, a list's row): the "AI" badge and
its state in a word, and the request in full in a popover, with its proposal to use or ignore. The short texts are
the module's (`IDEA_AI.CHIP.*`); the popover's follow `texts`. The chip is Ionic's, skinned by the project's theme.

## Selector

idea-ai-chip

## Inputs

- `request` (_IDEAAIRequestTracker_) - The request to show.
- `fields` (_IDEAAIRequestField[]_) - The proposal's fields, for the popover (see `idea-ai-request`).
- `texts` (_IDEAAIRequestTexts_) - Texts of the request's own for the popover, over the module's (translation keys or texts).
- `icons` (_Partial<Record<IDEAAIRequestState, string>>_) - Icons of the request's own, by state, over the module's (e.g. the ones of the project's design system).

## Outputs

- `use` (_any_) - The proposal, when the user chooses to use it: the page puts it in the form.
