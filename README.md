# Ceylon Spice (`Rasa`)

A React Native TypeScript recipe discovery mobile app built for **IN3210 Assignment 2** (Index: `234075U` — **Domain:** Food & Recipes, **Twist:** Infinite Scroll).

Ceylon Spice pairs curated Sri Lankan, South Indian, and Italian dishes with international recipes fetched dynamically over paginated REST endpoints, supporting secure session persistence, offline favourites, and Light/Dark themes.

---

## Project Overview & API Justification

### Domain & Twist (`234075U`)
- **Domain — Food & Recipes:** Browse curated and global dishes, inspect prep/cook time, servings, calories, ratings, ingredients, and step-by-step cooking instructions, and bookmark favourites offline.
- **Twist — Infinite Scroll:** Paginated feed fetching (`limit=10`, incrementing `skip`) triggered smoothly via `FlatList` `onEndReached`, complete with a loading-more footer indicator, end-of-menu state, pull-to-refresh (`RefreshControl`), and ID-based deduplication.

### Why DummyJSON Recipes API?
The app integrates with the public **[DummyJSON](https://dummyjson.com)** REST API (`/auth/login`, `/auth/me`, `/users/add`, `/recipes`, and `/recipes/{id}`) because:
1. **End-to-end auth + domain support in one API:** DummyJSON provides real JWT login and token verification endpoints (`/auth/login`, `/auth/me`) alongside rich recipe payloads (ingredients, step arrays, prep/cook times, calories, ratings, and images) without requiring custom backend hosting.
2. **Native `limit` / `skip` pagination:** `/recipes?limit={limit}&skip={skip}` returns `{ recipes, total, skip, limit }`, directly supporting the Infinite Scroll twist and end-of-list detection.
3. **Sri Lankan localization layer:** Through `localizeRecipe.ts` inside RTK Query's `transformResponse`, recipe IDs `1–10` are seamlessly localized to Sri Lankan and signature regional dishes (e.g., *Sri Lankan Spicy Chicken Curry*, *Sri Lankan Chicken Biryani*, *Tempered Dhal Curry*, *Pol Roti*, *Vegetable & Egg Kottu*) while IDs `11+` stream international recipes directly from DummyJSON.

---

## Setup & Run Commands

### Prerequisites
- Node.js `>= 22.11.0`
- Android Studio / Android Emulator (or Xcode for iOS)
- React Native CLI environment configured

### Installation & Running
```sh
# 1. Install dependencies
npm install

# 2. Run on Android (starts Metro or connects to running Metro bundler)
npx react-native run-android
```

If Metro cache needs resetting:
```sh
npx react-native start --reset-cache
```

For iOS (macOS):
```sh
cd ios && pod install && cd ..
npx react-native run-ios
```

### Quality Checks & Tests
```sh
# Run Jest unit tests
npm test -- --watchAll=false

# Run ESLint
npm run lint

# Run TypeScript type checking
npx tsc --noEmit
```

### Demo Login Credentials
Use the following DummyJSON test account (or tap the **Demo Account (Tap to fill)** card on the Login screen):
- **Username:** `emilys`
- **Password:** `emilyspass`

---

## Core Features Implemented

- **Authentication & Persistent Session:**
  - `LoginScreen` and `RegisterScreen` built with `react-hook-form`, `@hookform/resolvers/zod`, and `zod` schemas with inline validation errors, focus/error input borders, and password visibility toggle.
  - Auth access tokens stored strictly in OS-level secure storage via `react-native-keychain` (`src/features/auth/secureToken.ts`), restored automatically on startup (`restoreSession`), and wiped on logout (`clearToken`).
  - Logged-in user's name displayed in both the main header badge (`MainTabs`) and the `HomeScreen` welcome banner.
- **Typed Navigation Architecture:**
  - `RootNavigator` switches cleanly between `AuthNavigator` (`Login`, `Register`) and `MainTabs` (`HomeTab`, `FavouritesTab`), with `HomeStackNavigator` (`HomeList` -> `Details`) using strict TypeScript route param definitions in `src/app/navigation/types.ts`.
- **Infinite Scroll Recipe Feed (`HomeScreen`):**
  - Paginated `useGetRecipesQuery({ limit: 10, skip })` with loading, error (+ Retry button), empty (+ Refresh button), inline pagination error retry, `"Loading more recipes..."` footer indicator, `"You've reached the end of the menu"` completion indicator, and `RefreshControl` pull-to-refresh.
- **Recipe Details (`DetailsScreen`):**
  - Receives only `{ recipeId: number }` via route params and fetches full recipe data independently via `useGetRecipeByIdQuery(recipeId)`.
  - Displays hero image, cuisine/difficulty/meal-type badges, quick-stats cards (Total Time, Servings, Calories, Rating), ingredients list, numbered instructions, and a favourite toggle.
- **Favourites & Offline Persistence (`FavouritesScreen` & `RecipeCard`):**
  - Add/remove favourites from **both** `RecipeCard` (on Home and Favourites) and `DetailsScreen`.
  - Persists favourites across app restarts via `react-native-mmkv`, with an attractive empty state featuring an **Explore Recipes** action button.
- **Light & Dark Mode + Mobile Accessibility:**
  - `themeSlice` + `themeStorage` (MMKV) + `useTheme()` hook across all screens, navigators, and shared components.
  - 100% `react-native-vector-icons/Feather` icons and `>= 48dp x 48dp` interactive touch targets (`MIN_TOUCH_TARGET = 48`).

---

## Feature-Based Folder Structure

```text
src/
├── app/
│   ├── hooks.ts                    # Typed useAppDispatch & useAppSelector hooks
│   ├── store.ts                    # Redux store + RTK Query middleware
│   └── navigation/
│       ├── AuthNavigator.tsx       # Login & Register stack
│       ├── HomeStackNavigator.tsx  # HomeList -> Details stack
│       ├── MainTabs.tsx            # Bottom tabs (Home, Favourites) + header controls
│       ├── RootNavigator.tsx       # Session restoration & Auth/Main switch
│       └── types.ts                # Strict React Navigation ParamLists
├── features/
│   ├── auth/
│   │   ├── __tests__/auth.test.ts  # Zod schema & authSlice unit tests
│   │   ├── authApi.ts              # DummyJSON /auth/login, /auth/me, /users/add
│   │   ├── authSlice.ts            # Login, register, restoreSession, logout thunks
│   │   ├── LoginScreen.tsx         # Sign-in screen with Zod validation
│   │   ├── RegisterScreen.tsx      # Registration screen with Zod validation
│   │   ├── schema.ts               # Zod login & register schemas
│   │   └── secureToken.ts          # react-native-keychain token persistence
│   ├── favourites/
│   │   ├── __tests__/favouritesSlice.test.ts
│   │   ├── FavouritesScreen.tsx    # Saved recipes list & Explore CTA empty state
│   │   ├── favouritesSlice.ts      # toggleFavourite & removeFavourite reducers
│   │   └── favouritesStorage.ts    # MMKV offline storage helpers
│   ├── recipes/
│   │   ├── __tests__/localizeRecipe.test.ts
│   │   ├── DetailsScreen.tsx       # Single-recipe details via getRecipeById
│   │   ├── HomeScreen.tsx          # Infinite scroll feed & pull-to-refresh
│   │   ├── localizeRecipe.ts       # Curated Sri Lankan/regional dishes (IDs 1–10)
│   │   ├── RecipeCard.tsx          # Recipe card with quick-favourite heart button
│   │   ├── recipesApi.ts           # RTK Query API (getRecipes, getRecipeById)
│   │   └── types.ts                # Recipe & RecipesResponse interfaces
│   └── theme/
│       ├── __tests__/themeSlice.test.ts
│       └── themeSlice.ts           # Light/Dark mode Redux state + MMKV sync
└── shared/
    ├── api/
    │   └── config.ts               # API_BASE_URL configuration
    ├── components/
    │   ├── AppButton.tsx           # Themed accessible button
    │   └── PlaceholderScreen.tsx   # Themed placeholder layout
    └── theme/
        ├── colors.ts               # Light & Dark semantic color palettes
        ├── index.ts                # Theme barrel exports
        ├── spacing.ts              # spacing, radius, MIN_TOUCH_TARGET (48dp)
        ├── themeStorage.ts         # MMKV theme persistence
        ├── typography.ts           # Typography scale
        └── useTheme.ts             # Dynamic Light/Dark theme hook
```

---

## State Management & Persistence Architecture

| Layer | Technology | Responsibility |
|-------|------------|----------------|
| **Remote Server State & Caching** | Redux Toolkit + RTK Query (`recipesApi`) | Paginated `/recipes` fetching, `/recipes/{id}` caching, `transformResponse` localization, loading/error states |
| **Client UI & Domain State** | Redux Toolkit Slices (`authSlice`, `favouritesSlice`, `themeSlice`) | Authenticated user profile, saved favourites list, active Light/Dark theme mode |
| **Sensitive Token Persistence** | `react-native-keychain` | Stores JWT access token exclusively in Android Keystore / iOS Keychain; never stored in Redux or MMKV |
| **Fast Offline Persistence** | `react-native-mmkv` | Synchronous local persistence for saved favourites (`@ceylon_spice/favourites`) and theme mode (`@ceylon_spice/theme`) |

---

## Key Decisions

1. **RTK Query Pagination & Deduplication Strategy:**
   Rather than storing all server recipes in a manual Redux slice with custom `fetch` thunks, `recipesApi` handles network requests, request deduplication, and per-recipe detail caching (`getRecipeById`) out of the box. In `HomeScreen.tsx`, incremental `skip` offsets (`PAGE_SIZE = 10`) are merged only when `data.skip === skip` and filtered through a `Set<number>` of seen IDs. This prevents stale-page race conditions during rapid scrolling and guarantees zero duplicate cards across pagination and pull-to-refresh.
2. **Strict Keychain vs. MMKV Security Separation:**
   Authentication access tokens are sensitive credentials and are written solely to `react-native-keychain` via `secureToken.ts`, backed by Android Keystore / iOS Keychain. Non-sensitive user preferences (Dark Mode) and saved recipe bookmarks (`favouritesSlice`) use `react-native-mmkv` for instant synchronous startup reads without exposing auth secrets in plaintext key-value storage or Redux state.
3. **Feature-Based Folder Organization:**
   Code is grouped by domain (`auth`, `recipes`, `favourites`, `theme`) rather than by file type (`screens/`, `reducers/`). Co-locating each feature's API client, slice, storage adapter, screens, and unit tests keeps dependencies explicit and makes `src/app/` (wiring & navigation) and `src/shared/` (reusable design tokens & config) cleanly decoupled.
4. **Centralized Theme Token Architecture:**
   All colors, spacing, corner radii, typography, and touch-target minimums (`MIN_TOUCH_TARGET = 48`) are defined once in `src/shared/theme/` and consumed dynamically via `useTheme()`. Separating semantic roles (`background`, `surface`, `inputBackground`, `placeholder`, `onPrimary`, `badgeBg`, `badgeNeutralBg`, `overlay`) ensures consistent contrast and readability across both Light Mode and Dark Mode without duplicating component logic.

---

## Testing Overview

Unit tests run via Jest (`npm test -- --watchAll=false`) with native modules (`react-native-mmkv`, `react-native-keychain`, `react-native-vector-icons/Feather`, `react-native-safe-area-context`) mocked in `jest.setup.js`:

- **5 Test Suites Passed / 38 Tests Passed:**
  - `src/features/auth/__tests__/auth.test.ts` — Zod `loginSchema` & `registerSchema` validation + `authSlice` async thunks (`loginUser`, `registerUser`, `restoreSession`, `logoutUser`, `clearError`)
  - `src/features/favourites/__tests__/favouritesSlice.test.ts` — `toggleFavourite`, `removeFavourite`, and MMKV persistence sync
  - `src/features/theme/__tests__/themeSlice.test.ts` — `toggleTheme`, `setTheme`, and MMKV persistence sync
  - `src/features/recipes/__tests__/localizeRecipe.test.ts` — Curated recipe overrides for IDs 1–10 and pass-through for IDs outside 1–10
  - `__tests__/App.test.tsx` — Root `<App />` render smoke test

---

## Screenshots

| Screen | Preview | Description |
|--------|---------|-------------|
| **Login** | ![Login](docs/screenshots/login.png) | Branded Ceylon Spice sign-in screen with Zod validation and demo credential helper |
| **Home** | ![Home](docs/screenshots/home.png) | Personalized welcome banner and recipe cards with quick-favourite heart toggles |
| **Details** | ![Details](docs/screenshots/details.png) | Hero image, quick-stats bar, ingredients, and numbered cooking steps |
| **Favourites** | ![Favourites](docs/screenshots/favourites.png) | Offline-persisted favourites list with quick-remove and empty-state CTA |
| **Infinite Scroll** | ![Infinite Scroll](docs/screenshots/infinite-scroll.png) | Paginated feed loading-more footer and end-of-menu state |
| **Dark Mode** | ![Dark Mode](docs/screenshots/dark-mode.png) | Full Dark Mode palette across feeds, forms, and recipe details |

---

## License

Private academic project (IN3210 Mobile Application Development).
