# IDEA Ionic extra

IDEA's extra components and services built on **Ionic 8**, and distributed with different NPM packages.

_The last version fully compatible with **Ionic 7** is [v7.3.0](https://github.com/iter-idea/IDEA-Ionic8-extra/releases/tag/v7.3.0)._
_The last version fully compatible with **Ionic 6** is [v6.13.0](https://github.com/iter-idea/IDEA-Ionic8-extra/releases/tag/v6.13.0)._
_The last version fully compatible with **Ionic 5** is [v5.29.4](https://github.com/iter-idea/IDEA-Ionic8-extra/releases/tag/v5.29.4)._

## Packages

**[Documentation](modules.md)**.

- [common](modules/common)
- [agenda](modules/agenda)
- [ai](modules/ai)
- [auth](modules/auth)
- [auth0](modules/auth0)
- [barcode](modules/barcode)
- [editor](modules/editor)
- [teams](modules/teams)
- [uncommon](modules/uncommon)

## Use

To use a module in a project, install it through NPM (together with its dependencies):

```
npm i --save @idea-ionic/<module>
```

Make sure to install to follow the instructions of each specific module.

## Develop

This is a single Angular CLI workspace: every dependency lives in the **root** `package.json`, and the libraries are built from the root — sibling `@idea-ionic/*` packages resolve from the locally-built `dist/` via tsconfig `paths`. The per-module `package.json` files only declare what **consumers** need (peer dependencies); they are **not** meant to be installed individually.

Install once, from the repository root — do **not** run `npm i` inside `modules/*`:

```
npm ci
```

It takes npm 12 or later (`npm install -g npm@12`: Node's own is older). A version of a dependency is installed only 7 days after its publication, and no dependency runs its install script unless `package.json` approves it (`allowScripts`): the rules are in `.npmrc`.

Build the libraries in dependency order (`common` and `uncommon` first); `build:all` encodes that order:

```
npm run build:all      # build every module, in order
ng build common        # or a single module — build its @idea-ionic/* dependencies first
```

Lint and format:

```
npm run lint
npm run format         # write changes; or `npm run format:check` to verify
```

## Release

_**Note well: before to release, test everything and make a pull request with the changes to be approved.**_

Note: the versions of this lib's modules should advance together (Angular's standard); therefore, **all the modules (also unchanged ones) will publish a new version!**

To release a new version, make sure all the files are committed, then run (depending on the version type):

```
./publish.sh major|minor|patch
```

Then, **commit the changes** (commit message: `vX.Y.Z`).
