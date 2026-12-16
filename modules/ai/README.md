# IDEA Ionic extra ≫ AI

The views of the AI functions of IDEA's AI standard (inference on Amazon Bedrock): the request of an AI function's work
on a key, that the app makes and follows until it settles, its proposal to use or ignore, and the mark of what came
from it.

[Package on NPM](https://www.npmjs.com/package/@idea-ionic/ai).

## To install

```
npm i --save @idea-ionic/ai
```

_Be sure to install all the requested peer dependencies._ To make sure the translations are loaded into the project:

- add a reference to this module in the environment variable `idea.ionicExtraModules` (see `environment.ts`);
- copy the `i18n/ai` folder (you can filter the languages you need) of the module in the project's `assets/i18n` folder.

## The contract with the back-end

A **request** (`AIRequest` of `idea-toolbox`) is an AI function's work on a key: made once, run, settled (`PENDING`,
then `DONE`, `FAILED` or `SKIPPED`), with its proposal. The project's API serves it without its trace, through
idea-aws's `AI`, from any resource controller (e.g. two actions of the resource of the entity the function serves):

- `request(key, { documents })` makes the request of a key, once its documents are there; a key already requested
  answers its request; made while the function can't run, it is recorded as skipped with the reason (`DISABLED`,
  `BUDGET`, `UNAVAILABLE`) and queued at the next request of the key once the function can;
- `getRequest(key)` tells where the request of a key stands, never making it: `null` for a key never requested.

## Following a request

```ts
cover = inject(IDEAAIRequestsService).track<CoverProposal>({
  request: key => this._books.readCover(key),
  get: key => this._books.readCoverResult(key),
  toProposal: output => new CoverProposal(output),
  isEmpty: proposal => proposal.isEmpty(),
  subject: 'BOOKS.THE_COVER'
});

// a file just uploaded
this.cover.start(coverURI);
// back to editing: a request made moments ago, or a proposal not used yet, shows again
this.cover.resume(book.coverURI);
// saved, or the page left
this.cover.stop();
```

The tracker's `state()` (`pending`, `ready`, `applied`, `slow`, `failed`, `unavailable`, `tooLarge`) and `proposal()`
are signals. Some states aren't the request's: `applied` (the user used the proposal), `slow` (the wait is over, the
request may still run), `failed` also for a request done with nothing to propose, `unavailable` for one the function
couldn't do: skipped because it couldn't run, or failed for a cause other than its content (`AIRequest.isUnavailable`),
which runs again at the next request of its key. A request is a help: what goes wrong becomes a state, never an error;
a call that fails while the request is followed is made again at the next round, within the wait (2 minutes,
`maxWaitMs`; every 3 seconds, `pollMs`), while one that fails making it ends as `unavailable`. A proposal ignored
(`dismiss`) doesn't come back when the same key is resumed.

## The views

Every view marks the request with the "AI" badge (`IDEA_AI.BADGE`), so that what an AI function proposes is never
taken for one of the app's notices.

- `idea-ai-request`: the request inline, where the page shows what it is about. While it runs and once it proposes, a
  card: the proposal's `fields` wait for their values, then fill in at the same size, to use or ignore; then the
  proposal used. A request that ended with none (taking long, nothing to propose, not available, a file too large)
  takes one line, its hint in the tooltip.
- `idea-ai-chip`: the request in a chip, where there's little room; the full request in a popover.
- `idea-ai-mark`: the mark of a value filled in from the proposal, next to its field until the save.
- A toast, in a corner of the screen, when the proposal gets ready, after a wait, with no view of the request in sight
  (the page scrolled, or left): `subject` names it, `open` gives it a button.

```ts
coverFields = computed((): IDEAAIRequestField[] => {
  const proposal = this.cover.proposal();
  return [
    { label: 'BOOKS.TITLE', value: proposal?.title },
    { label: 'BOOKS.AUTHOR', value: proposal?.author }
  ];
});
```

```html
<idea-ai-request [request]="cover" [fields]="coverFields()" (use)="applyProposal($event)" />
<ion-input [(ngModel)]="book.title">
  <div slot="label">{{ 'BOOKS.TITLE' | translate }} @if (cover.state() === 'applied') { <idea-ai-mark /> }</div>
</ion-input>
```

Without `fields`, the proposal's values are the content projected in the view. `texts` gives a request words of its
own (`title`, `status` and `hint` by state, `use`, `dismiss`: translation keys or texts), e.g. "Reading the delivery
note…" while it runs.

## The look: the app's design system

The views take the app's look from tokens and settings only, as the sign-in pages of `@idea-ionic/auth` do: no
override of their internals is needed.

### Tokens

Set where the app sets its theme (light and dark); all optional, they default to the app's Ionic theme.

| Token                               | Default                                              |
| ----------------------------------- | ---------------------------------------------------- |
| `--idea-ai-accent`                  | `var(--ion-color-primary)`                           |
| `--idea-ai-neutral`                 | `var(--ion-color-medium)`                            |
| `--idea-ai-success`                 | `var(--ion-color-success)`                           |
| `--idea-ai-text-color`              | `var(--ion-text-color)`                              |
| `--idea-ai-muted-color`             | the neutral mixed with the text color (55%)          |
| `--idea-ai-border-color`            | `var(--ion-border-color)`, else the neutral at 35%   |
| `--idea-ai-border-width`            | `1px`                                                |
| `--idea-ai-radius`                  | `12px`                                               |
| `--idea-ai-background`              | `var(--ion-card-background)`                         |
| `--idea-ai-shadow`                  | `none`                                               |
| `--idea-ai-proposal-shadow`         | the shadow (of a proposal, ready or used)            |
| `--idea-ai-ready-border-color`      | the accent mixed with the border color (50%)         |
| `--idea-ai-font-size`               | `inherit`                                            |
| `--idea-ai-line-height`             | `1.35`                                               |
| `--idea-ai-padding`                 | `14px` (at the sides)                                |
| `--idea-ai-header-min-height`       | `44px` (the header, and a request on one line)       |
| `--idea-ai-header-background`       | `transparent`                                        |
| `--idea-ai-header-color`            | `inherit`                                            |
| `--idea-ai-header-border-color`     | the border color                                     |
| `--idea-ai-header-badge-background` | the badge's                                          |
| `--idea-ai-header-badge-color`      | the badge's                                          |
| `--idea-ai-title-font-size`         | `1.07em`                                             |
| `--idea-ai-title-font-weight`       | `700`                                                |
| `--idea-ai-status-color`            | the muted color                                      |
| `--idea-ai-status-font-size`        | `0.9em` (the status, the hint under a proposal used) |
| `--idea-ai-ready-status-color`      | the accent                                           |
| `--idea-ai-applied-status-color`    | the success                                          |
| `--idea-ai-line-color`              | the muted color (a request on one line)              |
| `--idea-ai-line-font-size`          | `inherit`                                            |
| `--idea-ai-icon-size`               | `1.15em`                                             |
| `--idea-ai-label-color`             | the muted color (the fields' labels)                 |
| `--idea-ai-fields-gap`              | `8px 18px`                                           |
| `--idea-ai-actions-justify`         | `flex-end`                                           |
| `--idea-ai-actions-gap`             | `4px`                                                |
| `--idea-ai-badge-background`        | the accent at 12%                                    |
| `--idea-ai-badge-color`             | the accent                                           |
| `--idea-ai-badge-radius`            | `999px`                                              |
| `--idea-ai-badge-font-size`         | `0.8em`                                              |
| `--idea-ai-badge-font-weight`       | `700`                                                |
| `--idea-ai-chip-color`              | the muted color (a chip with no proposal)            |
| `--idea-ai-chip-font-size`          | `12px`                                               |
| `--idea-ai-chip-height`             | `28px`                                               |
| `--idea-ai-chip-icon-size`          | `0.9em`                                              |
| `--idea-ai-popover-width`           | `min(360px, calc(100vw - 32px))`                     |
| `--idea-ai-mark-font-size`          | `0.75em` (the mark's badge)                          |
| `--idea-ai-toast-start`             | `auto` (the toast sits in a corner; on `:root` only) |
| `--idea-ai-toast-end`               | `16px` (on `:root` only)                             |
| `--idea-ai-toast-width`             | `min(400px, calc(100% - 32px))` (on `:root` only)    |
| `--idea-ai-toast-button-color`      | the toast's text color (on `:root` only)             |

Set them on `:root`, as the app's theme: the chip's popover and the toast are overlays, outside the page.

```scss
:root {
  --idea-ai-radius: var(--app-radius-md);
  --idea-ai-padding: var(--app-space-md);
  --idea-ai-proposal-shadow: inset 3px 0 0 var(--ion-color-primary);
}
```

The buttons, the chip, the popover and the toast are Ionic's: the app's own skins of `ion-button`, `ion-chip`,
`ion-popover` and `ion-toast` apply to them as to any other.

### Where a token isn't enough

The views' rules have no specificity: an app's plain selector on these classes applies, without `:root` or
`!important`. The exceptions are the components that Ionic styles with a class and the apps often by tag: the module's
rules are `ion-button.idea-ai-button`, `ion-chip.idea-ai-chip` and `ion-popover.idea-ai-popover`; to restyle one beyond
its tokens, use one class more (e.g. `.my-page ion-button.idea-ai-button`). The toast is an overlay: `.idea-ai-toast`
reaches it from the app's global styles.

`idea-ai-request`, `.idea-ai-request` (its box, with `data-state`: `pending`, `ready`, `applied`, `slow`, `failed`,
`unavailable`, `tooLarge`), `.idea-ai-request--line` (a request that ended with none), `.idea-ai-request-header`,
`.idea-ai-request-title`, `.idea-ai-request-status`, `.idea-ai-request-status-icon`, `.idea-ai-request-fields` (a
`dl`), `.idea-ai-request-content`, `.idea-ai-request-footer`, `.idea-ai-request-hint`, `.idea-ai-button` (the
`ion-button`s), `.idea-ai-badge`, `idea-ai-chip`, `.idea-ai-chip` (the `ion-chip`, with `data-state`),
`.idea-ai-chip-icon`, `.idea-ai-popover` (the `ion-popover`), `idea-ai-mark`, `.idea-ai-toast` (the `ion-toast`).

E.g. `.idea-ai-request[data-state='pending'] { border-style: dashed; }`.

### A view of the app's own

Where the app's design system has its own component for the purpose, the request is shown with it, and keeps
everything but the look: the wait, the resume, the calls made again, the toast. `state()` and `proposal()` drive the
component, `use()` and `dismiss()` answer its actions, `statusOf(texts, state)`, `hintOf(texts, state)` and
`titleOf(texts)` give the module's texts, `IDEA_AI_BADGE_ICON` the badge as an icon, and the directive
`ideaAIRequestView` tells the request when the component is in sight, for the toast:

```html
<app-message [ideaAIRequestView]="cover" [icon]="badgeIcon" [color]="cover.state() === 'ready' ? 'primary' : 'medium'">
  {{ statusOf({}, cover.state()) | translate }}
</app-message>
```
