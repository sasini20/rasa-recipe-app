# AI Usage & Engineering Review Log

This document records how AI coding assistants were used while building **Ceylon Spice** (`Rasa`) for IN3210 Assignment 2 (Index `234075U` — Food & Recipes domain, Infinite Scroll twist), along with specific cases where AI-generated code was caught, reviewed, and manually corrected.

---

## 1. Areas Where AI Assistance Was Used

- **Project Scaffolding & Navigation Boilerplate:**
  AI was used to draft initial feature folders (`src/app/`, `src/features/`, `src/shared/`) and typed React Navigation stacks/tabs (`AuthNavigator`, `HomeStackNavigator`, `MainTabs`, `RootNavigator`).
- **RTK Query & Recipe Localization:**
  AI assisted in structuring `recipesApi.ts` with `createApi` / `fetchBaseQuery` (`getRecipes` with `limit` & `skip`, `getRecipeById`) and drafting the Sri Lankan & global curated recipe entries in `localizeRecipe.ts`.
- **Dark Mode Theming:**
  AI helped scaffold `themeSlice.ts`, `themeStorage.ts`, `darkColors` in `src/shared/theme/colors.ts`, and the `useTheme()` selector hook.
- **Jest Unit Testing & Mocking:**
  AI assisted in generating initial test cases for `auth.test.ts`, `favouritesSlice.test.ts`, `themeSlice.test.ts`, and `localizeRecipe.test.ts`, as well as mock stubs in `jest.setup.js`.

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
  1. Added dedicated semantic tokens (`onPrimary: '#FFFFFF'`, `inputBackground`, `placeholder`, `badgeBg`, `badgeNeutralBg`, `overlay`) to `src/shared/theme/colors.ts`.
  2. Guarded pagination merges in `HomeScreen.tsx` with `if (!data || data.skip !== skip) return;`, preserved visible items during pull-to-refresh with a `pendingRefreshRef`, and typed `allRecipes` as `Recipe[]` instead of `any[]`.
  3. Added a `48dp x 48dp` quick-favourite heart button directly on `RecipeCard.tsx`, added `Explore Recipes` CTA on `FavouritesScreen.tsx` empty state, and normalized `mealType: string | string[]` for DummyJSON compatibility.

---

## 3. Verification Workflow

All AI-assisted and manual changes were verified locally using:
1. `npx tsc --noEmit` — 0 TypeScript errors
2. `npm run lint` — 0 ESLint errors or warnings
3. `npm test -- --watchAll=false` — 5 test suites, 38 passing tests
