# AI Usage & Engineering Review Log

This document records how AI coding assistants were used while building **Ceylon Spice** (`Rasa`) for IN3210 Assignment 2 (Index `234075U` — Food & Recipes domain, Infinite Scroll twist), along with specific cases where AI-generated code was caught, reviewed, and manually corrected.

The AI tool used was GitHub Copilot in VS Code. Its output was treated as a draft: I checked suggestions against the implementation, assignment requirements, accessibility expectations, and local validation commands before keeping them.

---

## 1. Areas Where AI Assistance Was Used

- **Project Scaffolding & Navigation Boilerplate:**
  AI helped draft the feature-based folders (`src/app/`, `src/features/`, `src/shared/`) and typed React Navigation stacks/tabs (`AuthNavigator`, `HomeStackNavigator`, `MainTabs`, `RootNavigator`).
- **RTK Query & Recipe Localization:**
  AI assisted with `recipesApi.ts` using `createApi` / `fetchBaseQuery` (`getRecipes` with `limit` & `skip`, `getRecipeById`) and with the curated Sri Lankan/regional entries in `localizeRecipe.ts`.
- **Dark Mode Theming:**
  AI helped scaffold `themeSlice.ts`, `themeStorage.ts`, `darkColors` in `src/shared/theme/colors.ts`, and the `useTheme()` selector hook.
- **Jest Unit Testing & Mocking:**
  AI assisted in generating initial test cases for `auth.test.ts`, `favouritesSlice.test.ts`, `themeSlice.test.ts`, and `localizeRecipe.test.ts`, as well as mock stubs in `jest.setup.js`.
- **Profile & Account Flows:**
  AI assisted with the typed `ProfileTab`, profile update validation and Redux flow, per-user MMKV display-name overrides, and the password-change form/API request sequence. Password-change values stay within the screen/request flow; login and registration custom thunks dispatch only sanitized actions, not credential arguments.
- **State Purity & Session Recovery:**
  AI assisted with moving theme/favourite MMKV writes into Redux listener middleware, classifying unauthorized versus transient session-restore failures, and adding a retry state that preserves the Keychain token during offline/server errors.
- **UI Polish & Accessibility:**
  AI helped iterate on form states, Feather icon use, touch-target sizing, loading/empty/error states, and the editorial `WelcomeScreen`. I reviewed and refined the results against semantic theme tokens and `MIN_TOUCH_TARGET`. Recent work includes measured `onLayout` keyboard scrolling, a theme-aware logout confirmation modal, corrected password visibility icons, an in-button Sign In spinner, and the Home initial-content spinner.

---

## 2. AI Mistakes Caught & Manually Corrected

Every AI suggestion was audited against TypeScript strict checking, ESLint (`@react-native/eslint-config`), Jest execution, and security/UX requirements. Below are specific issues that were caught and fixed manually:

### A. Enforcing Keychain-Only Storage for Auth Tokens (Security Fix)
- **What AI suggested:** During early session persistence drafts, AI suggested storing the DummyJSON `accessToken` inside `react-native-mmkv` alongside user preferences or keeping the token string directly inside Redux `authSlice` state.
- **What was caught & fixed:** Per assignment security requirements, auth tokens must never live in MMKV, AsyncStorage, or Redux state. `src/features/auth/secureToken.ts` was written to isolate tokens strictly in `react-native-keychain` (`Keychain.setGenericPassword`, `getGenericPassword`, `resetGenericPassword` under service `'rasa.auth'`), while `authSlice.ts` stores only non-sensitive `AuthUser` profile fields and clears the Keychain entry completely on `logoutUser`.

### B. Relative Import Paths & Immer Proxy Assertions in Slice Tests
- **What AI generated:** In `src/features/theme/__tests__/themeSlice.test.ts` and `src/features/favourites/__tests__/favouritesSlice.test.ts`, AI initially generated incorrect relative import paths to `themeStorage` (`../../shared/theme/themeStorage` instead of `../../../shared/theme/themeStorage`), and attempted to assert directly against mutated draft arrays/state references instead of reading serialized state via `store.getState()`.
- **What was caught & fixed:** Fixed the module and `jest.mock(...)` paths to match the nested `__tests__` directory depth (`../../../shared/theme/themeStorage` and `../favouritesStorage`), configured a clean `configureStore` instance per test, and verified state transitions through `store.getState().theme.mode` and `store.getState().favourites.items` alongside `toHaveBeenCalledWith` assertions on the mocked MMKV storage helpers.

### C. ESLint Global Declaration in `jest.setup.js`
- **What AI generated:** AI created `jest.setup.js` with `jest.mock(...)` calls for `react-native-mmkv`, `react-native-keychain`, `react-native-vector-icons/Feather`, and `react-native-safe-area-context` without declaring the Jest global for ESLint.
- **What was caught & fixed:** Running `npm run lint` failed with `no-undef` on `jest`. Added `/* global jest */` at the top of `jest.setup.js` and updated `jest.config.js` `transformIgnorePatterns` so ESM packages (`@reduxjs/toolkit`, `react-redux`, `@react-navigation`, `immer`, `react-hook-form`, `@hookform/resolvers`) transform cleanly in Jest.

### D. Dark Mode Contrast, Pagination Race Conditions, and Touch Targets
- **What AI generated:**
  1. Initial Dark Mode styling used `themeColors.surface` as the icon/text tint on filled primary and favourite buttons. In Light Mode `#FFFFFF` looked crisp, but in Dark Mode `themeColors.surface` became `#221F1D` (dark charcoal), making icons nearly invisible on `#E86A33` / `#EF5350`.
  2. `HomeScreen.tsx` appended `data.recipes` inside `useEffect([data, skip])` without verifying `data.skip === skip`, and wiped `allRecipes` to `[]` during pull-to-refresh.
  3. `RecipeCard.tsx` initially omitted a direct quick-favourite toggle button.
- **What was caught & fixed:**
  1. Kept a dedicated `onPrimary: '#FFFFFF'` foreground for content on filled primary buttons in both palettes, alongside semantic tokens such as `inputBackground`, `placeholder`, `badgeBg`, `badgeNeutralBg`, and `overlay`.
  2. Guarded pagination merges in `HomeScreen.tsx` with `if (!data || data.skip !== skip) return;`, added a synchronous in-flight page lock for rapid `onEndReached` calls, preserved the loaded list until refresh completes, and typed `allRecipes` as `Recipe[]`.
  3. Added a `48dp x 48dp` quick-favourite heart button directly on `RecipeCard.tsx`, added the `Explore Recipes` CTA on `FavouritesScreen.tsx` empty state, and normalized `mealType: string | string[]` for DummyJSON compatibility.

### F. Sanitized Credentials, Session Recovery & Pure Persistence
- **What needed refinement:** `createAsyncThunk` retains its original argument in action metadata, so passing login or registration form objects could expose plaintext passwords to Redux action history even though passwords were not in slice state. Session restoration also treated every `/auth/me` failure as an invalid token, and theme/favourite reducers wrote directly to MMKV.
- **What was corrected:** Replaced credential-bearing async thunks with custom thunks that dispatch only password-free status and user actions. Session restoration now clears Keychain only on 401/403 or an invalid session response; transient failures retain the token and show a retry option. Theme and favourite writes now run in listener middleware after pure reducer updates. Login/registration schemas trim names and usernames while preserving passwords exactly.
- **How it was checked:** Added tests for action payload redaction, both session-restore error classes, whitespace validation, reducer purity, listener persistence, pagination races/refresh/deduplication, Details fetch/favourites, RecipeCard summaries, and Profile editing/password submission.

### E. Welcome Screen Layout & Dark-Mode Banding
- **What AI generated:** An earlier welcome concept used a floating card/box around the brand content, included an `award` badge and an arrow in the primary action, and used several nested translucent rectangles to build the background wash.
- **What was caught & refined:** I changed the welcome screen to a borderless editorial layout, removed the badge and arrow, and replaced the overlapping multi-band overlays with one full-screen wash per theme using `StyleSheet.absoluteFill`. That avoids visible rectangular seams in Dark Mode. I also added measured space above the headline block while keeping the wordmark/tagline above it and retaining semantic `useTheme()` colors and the `MIN_TOUCH_TARGET = 48` control sizing.

### G. Input Scrolling, Logout Confirmation & Loading Feedback
- **What needed correction:** An initial field-scroll implementation used `measureLayout` with refs that were not native components, producing a runtime warning and unreliable scrolling.
- **What was refined:** Replaced native measurement with accumulated `onLayout` offsets for focused fields, added the theme-aware logout modal with Cancel/backdrop/Android-back dismissal, corrected the eye icon state, and kept the Sign In label beside its disabled loading spinner. Home now uses a centered themed spinner while the first recipe page loads.
- **How it was checked:** Updated Jest screen tests for the Sign In and Home loading indicators and the Profile logout modal. Screen tests use `react-test-renderer` in this repository; no React Native Testing Library dependency is present.

---

## 3. Verification Workflow

I reviewed and verified all code submitted for this project and understand every line included in the submission. All AI-assisted and manual changes were verified locally using:
1. `npx tsc --noEmit` — 0 TypeScript errors
2. `npm run lint` — 0 ESLint errors or warnings
3. `npm test -- --watchAll=false` — 10 test suites, 63 passing tests
