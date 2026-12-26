---
title: "Shell of the area and sign-in screens"
id: V2-19
issue: 237
labels: [phase-2, feature]
milestone: "Lot 2"
depends_on: [V2-02, V2-03, V2-18]
branch: feat/237-admin-shell
---

# Shell of the area and sign-in screens

**Goal.** The frame of every private screen, and the first screen to pass the gate.

**Specs:** 12, 13, 21, 24. **Depends on:** V2-02 Compare each screen with its board in CI, V2-03 Draw the screens the mockup does not show yet, V2-18 Deny by default, headers and limits.
**Boards:** `Connexion`, `ConnexionMobile`, `AdminChargement`, `Installation`, `AdminErreur`.

## Scope
- Layout `admin`: side menu with counts, session line, sign out, the small sea at the bottom; on a phone, the menu of `AdminMobile`.
- French only (`defineI18nRoute` with `fr`). The texts live in `i18n/locales/admin.fr.json`, loaded by the layout alone, so that the public pages do not download them.
- Shared pieces, used by all the screens: `AdminPage`, `AdminTable` (a list on a phone), `AdminField`, `AdminConfirm`, `AdminEmpty`, `AdminSkeleton`.
- `Installation` and `AdminErreur` hold several states: the first one is compared as a screen, those of the annex are built from it and checked by eye in the pull request.
- When the session ends while a form is open, `AdminField` values stay on the screen, the sign-in opens over it, and the save is sent again afterwards.
- The mockup comparison is calibrated here: the threshold found on `Connexion` applies to every following screen.

**Files:** `app/layouts/admin.vue`, `app/pages/admin/connexion.vue`, `app/pages/admin/setup.vue`, `app/components/admin/`, `i18n/locales/admin.fr.json`

## Acceptance criteria
- [ ] The five boards pass the gate. Arthur has seen the sign-in screen beside its board before the next screens start.
- [ ] A session revoked in the middle of a form: after the sign-in, every field still holds what was typed.
- [ ] While the database wakes up, the skeleton of `AdminChargement` shows and nothing moves when the data comes.
- [ ] Definition of done of Spec 18, and the rules of `docs/plan/PLAN-V2.md` (mockup, smoothness, security)

## Pull request
One pull request from `feat/237-admin-shell` to `dev`, titled in Conventional Commits and ending with `(#237)`.
