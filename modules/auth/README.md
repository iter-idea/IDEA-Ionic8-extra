# IDEA Ionic extra ≫ Auth

Authentication flow to IDEA's Cognito users pools.

[Package on NPM](https://www.npmjs.com/package/@idea-ionic/auth).

## To Install

```
npm i --save @idea-ionic/auth
```

_Be sure to install all the requested peer dependencies._

To make sure the translations are loaded into the project:

- add a reference to this module in the environment variable `idea.ionicExtraModules` (see `environment.ts`);
- copy the `i18n/auth` folder (you can filter the languages you need) of the module in the project's `assets/i18n` folder.

Make sure that there is a path (tsconfig file) pointing to `@env` which contains the environment files (Angular standard).
Finally, add in the environments desired the variables you find in the `environment.ts` file of this module.

Additionaly, if you want to allow only one simultaneous session per account, [implement what is suggested in this document](https://www.notion.so/iter-idea/894fbfce395f4bdeb0a85b3a217bc86b?pvs=4).

Additionaly, if you want to configure OKTA integration, [follow this guide](https://www.notion.so/iter-idea/18445eea580780349282e1120e7c444f?pvs=4).

## The session (`isAuthenticated`)

`isAuthenticated(offlineAllowed, getFreshIdTokenOnExp?, onSessionOver?)` reads the session, refreshed if needed, and rejects with `UserUnAuthenticatedException` when there's none. While the app runs, one timer then refreshes the session's tokens every 15 minutes (after 1, when Cognito can't be reached), however many times the app calls it (e.g. its guard, at the start and at every resume, and some of its pages): each fresh ID token goes to every `getFreshIdTokenOnExp` received, e.g. to update the API client's. The last `onSessionOver` received learns that the session ended while the app ran: its refresh token expired or was revoked, the user signed out in another tab, or another user signed in there (the refresh never hands another user's tokens over). The refresh stops there, as at the logout and at a new sign-in, and the app can lead the user to the sign-in page instead of sending requests the API would refuse. `onSessionOver` can come together with the rejection of a call in flight, after the app has already ended the session on such a rejection, and more than once: its handler must stand it. A call that finds another user's session starts over: what was registered for the previous one is dropped, without `onSessionOver`.

## New sign-in pages (`IDEAAuthRoutes`)

Modern pages for every flow (sign-in with the email first, new password, MFA, password reset, sign-up, SSO), that an app brands with tokens and settings only: no override of their internals is needed. The pages of `routes` stay exactly as they are, for the apps that don't switch.

To switch, mount `IDEAAuthRoutes` in place of `routes`, on the same path (URLs, guards and links stay the same):

```ts
import { IDEAAuthRoutes } from '@idea-ionic/auth';

{ path: 'auth', children: IDEAAuthRoutes, canActivate: [initGuard] }
```

Import them, rather than lazy-loading them with `loadChildren`: the app's guards bring the module into the start-up bundle anyway, where a dynamic `import()` would keep all of it, the old pages included; a static import lets the build drop what the app doesn't use. The same goes for `IDEAAppStatusRoutes` of `@idea-ionic/common`.

Then delete the app's CSS aimed at the old pages (`.authCard`, `.flexBox`, `idea-sign-in`, …): it no longer applies.

### External providers (SSO)

`env.aws.cognito.externalProviders` lists the app's providers, each `{ name, emailDomains }`. Whoever types an email of one of those domains goes to `auth/sso?provider=<name>&go=true`, whatever the provider's protocol on Cognito (SAML or OIDC); the same link can be the app's icon in the company's portal. Cognito's client must have the page as a callback. An app that lists its providers signs in only through them: a link naming another one (e.g. one not yet on in that stage) opens the app. The flow carries a `state` and PKCE (`S256`), kept in the tab's `sessionStorage`: a return to another tab, or with a code the tab didn't ask for, signs nobody in. The sign-in and the password reset never ask such an email for a password of the app (its account has none, or one it can't use): the password reset asks Cognito nothing and, like the page of the reset code, says so and offers the provider's sign-in instead; the sign-in opens on the email, not on the password, even when the flow already knows it.

A provider with `type` (deprecated) goes to `auth/<type>`, and `auth/okta` stays mounted on the same page for the links already handed out.

### Accounts never activated

An account created with a temporary password stays `FORCE_CHANGE_PASSWORD` until its first sign-in replaces it, and two things go wrong in that state:

- after the pool's `TemporaryPasswordValidityDays`, the sign-in fails with `NotAuthorizedException`, the same name as a wrong password: the sign-in page tells it from the message ("Temporary password has expired…") and says that the temporary password expired;
- the password reset gets no code, and Cognito doesn't say so: with `PreventUserExistenceErrors` on, it answers the request as if it had sent one.

By default the sign-in page asks to get a new temporary password from whoever manages the app. With `environment.idea.auth.preparePasswordResetPath`, the password reset reaches those accounts too, and the sign-in page leads to it instead. The setting is the API path of the app's public action (no authorizer), which the page asks before every reset, after the check of the external providers' domains: `PATCH <path>` with `{ action: 'PREPARE_PASSWORD_RESET', email }`. Its failure doesn't stop the reset: the page waits for it 10 seconds at most, and logs it in the console as a warning. The back-end does it with `Cognito.preparePasswordReset` of `idea-aws` (≥ 4.11.0; its role needs `cognito-idp:AdminGetUser` and `cognito-idp:AdminSetUserPassword` on the pool): an account never activated, enabled, with a verified email and not linked to an external provider gets a random permanent password that nobody knows, so that it becomes `CONFIRMED` and Cognito sends the code; any other account is left as it is. The action answers nothing, unless the app accepts to tell whether an email has an account: then `{ outcome: 'NOT_FOUND' }` or `{ outcome: 'DISABLED' }` (the method's outcomes), which the page shows instead of asking for a code. The app can word these two answers itself (e.g. pointing to its registration request) with the terms `IDEA_VARIABLES.USER_NOT_FOUND` and `IDEA_VARIABLES.USER_DISABLED`, which the page prefers to its own.

- The action's body carries an email typed by anyone, often of somebody with no account: keep it out of the logs (`idea-aws` logs every body: mask it in `getEventSummary`).
- Whoever knows the email of an account never activated can void its temporary password, even a valid one: its owner then goes through the reset. It's the price of a public action.
- Once prepared, the account is `CONFIRMED` though nobody has signed in: Cognito doesn't resend its invitation any more (`resendPassword` is refused), and the status no longer tells who never signed in.
- Leave it off where an account never activated may be meant to sign in through an external provider before it's linked to it (e.g. AIRP): such an account would get a password of the app, past the provider's rules. An account already linked never gets one anyway. An email of `externalProviders`' domains is only kept away by the page, which never asks the action for it: the action is public, so an app with external providers that turns the setting on refuses those domains in its action too.

The pages of `routes` don't have it.

### Settings

In `environment.idea.auth`, besides the current ones (`title`, `website`, `hasIntroPage`, `registrationIsPossible`, `passwordPolicy`, …):

- `logo`: `{ light: string; dark?: string }`, the paths of the logo, the dark one shown with the system's dark mode; default `assets/icons/icon-auth.svg` and `assets/icons/icon-auth-alt.svg`.
- `preparePasswordResetPath`: `string[]`, the API path of the action that lets the password reset reach the accounts never activated; off by default (see [Accounts never activated](#accounts-never-activated)).

The header shows the logo, the `title` and the `IDEA_VARIABLES.TAGLINE` term, if any; the footer the terms (`IDEA_VARIABLES.TERMS_AND_CONDITIONS_URL`, `IDEA_VARIABLES.PRIVACY_POLICY_URL`), the link to the intro page (with `hasIntroPage`: "Website", or the `IDEA_VARIABLES.INTRO_LINK` term, e.g. "Discover AIRP") and, with `website`, ITER IDEA's logo after "Made by" (or the `IDEA_VARIABLES.MADE_BY` term): the app's `assets/icons/idea.png` (`idea-alt.png` with the system's dark mode). Without `website`, which only these pages use, no credit.

A page that's always dark (e.g. a dark brand, also with the system's light mode) gives only `logo.light`, in its version for a dark background, and puts the light version of ITER IDEA's logo in both files.

### Tokens

Set where the app sets its theme (light and dark); all optional, they default to the app's Ionic theme.

| Token                               | Default                                                                                                       |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `--idea-auth-background`            | `var(--ion-background-color)`; any `background`: color, gradient, image                                       |
| `--idea-auth-color`                 | `var(--ion-text-color)`                                                                                       |
| `--idea-auth-color-muted`           | `var(--ion-color-medium)`                                                                                     |
| `--idea-auth-column-width`          | `380px`                                                                                                       |
| `--idea-auth-accent`                | `var(--ion-color-primary)`                                                                                    |
| `--idea-auth-accent-contrast`       | `var(--ion-color-primary-contrast)`                                                                           |
| `--idea-auth-link-color`            | the accent                                                                                                    |
| `--idea-auth-font-family`           | `var(--ion-font-family)`                                                                                      |
| `--idea-auth-title-font-family`     | the font family                                                                                               |
| `--idea-auth-title-font-size`       | `32px`                                                                                                        |
| `--idea-auth-title-font-weight`     | `600`                                                                                                         |
| `--idea-auth-radius`                | `12px`                                                                                                        |
| `--idea-auth-field-radius`          | the radius                                                                                                    |
| `--idea-auth-button-radius`         | the radius                                                                                                    |
| `--idea-auth-field-background`      | `transparent`                                                                                                 |
| `--idea-auth-field-color`           | the color                                                                                                     |
| `--idea-auth-field-border-color`    | the text color at 55% (3:1 on the background, for the fields to be seen)                                      |
| `--idea-auth-field-focus-color`     | the accent                                                                                                    |
| `--idea-auth-field-focus-ring`      | the primary color at 25%                                                                                      |
| `--idea-auth-field-height`          | `48px`                                                                                                        |
| `--idea-auth-button-height`         | `48px`                                                                                                        |
| `--idea-auth-button-font-weight`    | `600`                                                                                                         |
| `--idea-auth-button-text-transform` | `none`                                                                                                        |
| `--idea-auth-danger-color`          | `var(--ion-color-danger)`                                                                                     |
| `--idea-auth-success-color`         | a green readable in light and dark mode (it follows the system's mode: an app without a dark palette sets it) |
| `--idea-auth-notice-background`     | the text color at 6%                                                                                          |
| `--idea-auth-notice-color`          | the color                                                                                                     |
| `--idea-auth-logo-height`           | `40px`                                                                                                        |
| `--idea-auth-tagline-color`         | the muted color                                                                                               |
| `--idea-auth-app-name-color`        | the color                                                                                                     |
| `--idea-auth-app-name-font-weight`  | `700`                                                                                                         |
| `--idea-auth-app-name-font-size`    | `16px`                                                                                                        |
| `--idea-auth-app-name-separator`    | none; a line between the logo and the name, as a border (e.g. `1px solid #6bc3e2`)                            |
| `--idea-auth-header-gap`            | 35% of the logo's height                                                                                      |

```scss
:root {
  --idea-auth-background: var(--app-brand-navy);
  --idea-auth-color: #ffffff;
  --idea-auth-field-background: #ffffff;
  --idea-auth-field-color: var(--app-brand-navy);
}
```

### Where a token isn't enough

The pages' rules have no specificity: an app's plain selector on these classes applies, without `:root` or `!important`. The exceptions are the components that Ionic styles with a class and the apps often by tag: the module's rules are `ion-input.idea-auth-input`, `ion-button.idea-auth-button` and `ion-checkbox.idea-auth-checkbox`, which an app's `ion-input`, `ion-button` or `ion-checkbox` rules don't reach; to restyle one beyond its tokens, use one class more (e.g. `.idea-auth ion-button.idea-auth-button`). The page's background is painted on the `background` part of its `ion-content`, out of reach of an app's `ion-content { --background }`: `.idea-auth::part(background)` restyles it.

`.idea-auth` (the page's `ion-content`), `.idea-auth-header`, `.idea-auth-logo`, `.idea-auth-app-name`, `.idea-auth-tagline`, `.idea-auth-main`, `.idea-auth-column`, `.idea-auth-heading`, `.idea-auth-title`, `.idea-auth-subtitle`, `.idea-auth-form`, `.idea-auth-field`, `.idea-auth-label`, `.idea-auth-input` (the `ion-input`), `.idea-auth-hint`, `.idea-auth-account`, `.idea-auth-notice`, `.idea-auth-requirements`, `.idea-auth-actions`, `.idea-auth-button` (the `ion-button`), `.idea-auth-link`, `.idea-auth-agreements`, `.idea-auth-checkbox` (the `ion-checkbox`), `.idea-auth-footer`.

E.g. `.idea-auth-app-name { display: none; }` when the logo already carries the app's name.
