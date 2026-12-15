# IDEAAIRequestComponent

An AI function's request, inline, where the page shows what it is about (e.g. under a file just uploaded), with the
"AI" badge in every state. While it runs and once it proposes, a card: the proposal's fields, waiting for their
values and then filled in at the same size, to use or ignore, then the proposal used. A request that ended with none
takes one line, its hint in the tooltip. Changes are announced (`aria-live`). Its look follows the project's design
system through the `--idea-ai-*` tokens and its stable classes (see the module's README).

## Selector

idea-ai-request

## Inputs

- `request` (_IDEAAIRequestTracker_) - The request to show.
- `fields` (_IDEAAIRequestField[]_) - The proposal's fields: their labels while the request runs, then their values. Without them, the proposal's values
  are the projected content.
- `texts` (_IDEAAIRequestTexts_) - Texts of the request's own, over the module's (translation keys or texts).
- `icons` (_Partial<Record<IDEAAIRequestState, string>>_) - Icons of the request's own, by state, over the module's (e.g. the ones of the project's design system).

## Outputs

- `use` (_any_) - The proposal, when the user chooses to use it: the page puts it in the form.
