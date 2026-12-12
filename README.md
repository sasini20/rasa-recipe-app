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
3. **Sri Lankan localization layer:** `localizeRecipe.ts` runs in RTK Query's `transformResponse`. It replaces DummyJSON records for IDs `1–10` with curated dishes, including Sri Lankan recipes (such as *Spicy Chicken Curry*, *Tempered Dhal Curry*, *Pol Roti*, and *Vegetable & Egg Kottu*) alongside South Indian and Italian dishes. Other recipe IDs pass through from DummyJSON unchanged, so the feed remains broad while featuring local cuisine.

DummyJSON also provides the demo login and `/auth/me` session verification endpoints. Its `/users/add` registration endpoint is simulated and does not persist newly registered accounts.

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

## Core Features & Bonus Features

- **Authentication & Persistent Session:**
  - `LoginScreen` and `RegisterScreen` use `react-hook-form`, `@hookform/resolvers/zod`, and `zod` schemas with inline validation errors, focus/error input borders, and password visibility toggles (`eye-off` while hidden, `eye` while visible). The Sign In button keeps its label and shows a disabled, theme-contrast spinner while submitting.
  - Auth access tokens stored strictly in OS-level secure storage via `react-native-keychain` (`src/features/auth/secureToken.ts`), restored automatically on startup (`restoreSession`), and wiped on logout (`clearToken`).
  - Logout is available in `ProfileScreen`, where a theme-aware confirmation modal guards against accidental sign-outs. Confirming removes the Keychain token and clears the authenticated user from Redux. The shared `MainTabs` header shows the signed-in user's name and theme toggle, without a logout button.
- **Typed Navigation Architecture:**
  - `RootNavigator` switches between `AuthNavigator` (`Welcome`, `Login`, `Register`) and `MainTabs` (`HomeTab`, `FavouritesTab`, `ProfileTab`), with `HomeStackNavigator` (`HomeList` -> `Details`) using strict TypeScript route params in `src/app/navigation/types.ts`.
- **Infinite Scroll Recipe Feed (`HomeScreen`):**
  - Paginated `useGetRecipesQuery({ limit: 10, skip })` with a centered initial loading spinner, error (+ Retry button), empty (+ Refresh button), inline pagination error retry, `"Loading more recipes..."` footer indicator, `"You've reached the end of the menu"` completion indicator, and `RefreshControl` pull-to-refresh.
  - Appends only the response for the active `skip`, removes duplicate recipe IDs, and preserves the visible list while a pull-to-refresh resets pagination.
  - Bonus local filters include **Sri Lankan**, **Quick (< 30m)**, and **Top Rated**, with an empty state when no recipes match the selected filter.
- **Recipe Details (`DetailsScreen`):**
  - Receives only `{ recipeId: number }` via route params and fetches full recipe data independently via `useGetRecipeByIdQuery(recipeId)`.
  - Displays hero image, cuisine/difficulty/meal-type badges, quick-stats cards (Total Time, Servings, Calories, Rating), ingredients list, numbered instructions, and a favourite toggle.
- **Favourites & Offline Persistence (`FavouritesScreen` & `RecipeCard`):**
  - Add/remove favourites from **both** `RecipeCard` (on Home and Favourites) and `DetailsScreen`.
  - Persists favourites across app restarts via `react-native-mmkv`, with an attractive empty state featuring an **Explore Recipes** action button.
- **Profile & Account Security (`ProfileScreen`):**
  - Shows account initials, full name, username, email when available, saved-favourites count, and current theme without a decorative member badge.
  - First and last names are validated with `react-hook-form` + `zod`, sent to DummyJSON's `PATCH /users/{id}`, and stored as a per-user MMKV override so the display updates immediately and survives app restarts.
  - The password form validates current/new/confirmation values, checks the active Keychain session and current credentials, then requests a demo API update. Password values stay in the local form/API request and are never stored in Redux or MMKV; the UI explains DummyJSON's non-persistent mutation behavior.
  - All profile and registration inputs use accumulated `onLayout` offsets to scroll the focused field into view above the keyboard. Provides 48dp theme, favourites, and logout controls; logout opens a theme-aware modal with Cancel and destructive confirmation actions.
- **Light & Dark Mode + Mobile Accessibility:**
  - `themeSlice` + `themeStorage` (MMKV) + `useTheme()` hook across all screens, navigators, and shared components.
  - Feather icons and touch targets of at least `48dp x 48dp` (`MIN_TOUCH_TARGET = 48`).
  - The `WelcomeScreen` uses a borderless editorial layout, with semantic theme colors and one full-screen atmospheric wash per mode rather than a card or layered dark-mode bands.

---

## Feature-Based Folder Structure

```text
src/
├── app/
│   ├── hooks.ts                    # Typed useAppDispatch & useAppSelector hooks
│   ├── store.ts                    # Redux store + RTK Query middleware
│   └── navigation/
│       ├── AuthNavigator.tsx       # Welcome, Login & Register stack
│       ├── HomeStackNavigator.tsx  # HomeList -> Details stack
│       ├── MainTabs.tsx            # Bottom tabs (Home, Favourites, Profile) + header controls
│       ├── RootNavigator.tsx       # Session restoration & Auth/Main switch
│       └── types.ts                # Strict React Navigation ParamLists
├── features/
│   ├── auth/
│   │   ├── __tests__/auth.test.ts  # Zod schema & authSlice unit tests
│   │   ├── authApi.ts              # DummyJSON auth, user update and registration requests
│   │   ├── authSlice.ts            # Login, register, profile update, restore, logout
│   │   ├── LoginScreen.tsx         # Sign-in screen with Zod validation
│   │   ├── ProfileScreen.tsx       # Profile, name editing, password flow and shortcuts
│   │   ├── RegisterScreen.tsx      # Registration screen with Zod validation
│   │   ├── WelcomeScreen.tsx       # Borderless editorial welcome screen
│   │   ├── profileStorage.ts       # Per-user MMKV display-name overrides
│   │   ├── schema.ts               # Zod login, register, profile and password schemas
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

## Architecture Overview

`RootNavigator` restores the Keychain session and selects the authenticated (`MainTabs`) or unauthenticated (`AuthNavigator`) navigation flow. `MainTabs` owns the shared themed header and bottom tabs; `HomeStackNavigator` provides the Home-to-Details stack. Feature modules keep screens, domain state, API calls, persistence helpers, and focused tests together, while `src/app/` contains typed navigation and store wiring and `src/shared/` contains reusable theme and UI primitives.

---

## State Management & Persistence Architecture

| Layer | Technology | Responsibility |
|-------|------------|----------------|
| **Remote Server State & Caching** | Redux Toolkit + RTK Query (`recipesApi`) | Paginated `/recipes` fetching, `/recipes/{id}` caching, `transformResponse` localization, loading/error states |
| **Client UI & Domain State** | Redux Toolkit Slices (`authSlice`, `favouritesSlice`, `themeSlice`) | Authenticated user profile, saved favourites list, active Light/Dark theme mode |
| **Persistence Side Effects** | Redux listener middleware (`src/app/store.ts`) | Writes theme and favourite changes to MMKV after reducer updates; reducers remain pure |
| **Sensitive Token Persistence** | `react-native-keychain` | Stores JWT access token exclusively in Android Keystore / iOS Keychain; never stored in Redux or MMKV |
| **Fast Offline Persistence** | `react-native-mmkv` | Synchronous local persistence for saved favourites (`@ceylon_spice/favourites`), theme mode (`@ceylon_spice/theme`), and display-name overrides (`@ceylon_spice/profile_override_<id>`); never password values |

---

## Key Decisions

1. **RTK Query pagination and deduplication:** I use RTK Query for `limit`/`skip` requests and per-recipe detail caching instead of managing server data in a custom slice. In `HomeScreen`, I accept a page only when its `data.skip` matches the active `skip`, synchronously lock each requested page, append unseen IDs, and keep the current list visible until a refresh completes; this avoids stale-page races, repeated `onEndReached` increments, and duplicate cards. The feed stops at the API's `total` count and shows an explicit end-of-menu state.
2. **Keychain versus MMKV:** I keep the auth token in `react-native-keychain` and out of Redux, MMKV, and AsyncStorage. Login and registration use custom thunks that dispatch only sanitized status/user actions, so passwords do not appear in Redux action metadata. I use MMKV only for non-sensitive favourites, theme preference, and profile display-name overrides.
3. **Feature-based structure and pure reducers:** I group code by product area (`auth`, `recipes`, `favourites`, and `theme`) so each domain's screens, API/state logic, storage, and tests are easy to find. I keep application wiring and typed navigation in `src/app/`, and use Redux listener middleware for persistence writes outside reducers.
4. **Semantic themes and editorial welcome:** I centralize colors, spacing, typography, radii, and the `MIN_TOUCH_TARGET = 48` requirement in `src/shared/theme/` and consume semantic color roles through `useTheme()`. I kept the `WelcomeScreen` borderless and editorial, and use one full-screen wash per theme so the dark background stays smooth without stacked overlay seams.

---

## Testing Overview

Unit tests run via Jest (`npm test -- --watchAll=false`) with native modules (`react-native-mmkv`, `react-native-keychain`, `react-native-vector-icons/Feather`, `react-native-safe-area-context`) mocked in `jest.setup.js`:

- **10 Test Suites Passed / 63 Tests Passed:**
  - `src/features/auth/__tests__/auth.test.ts` — Zod validation, transient/unauthorized session restoration, sanitized auth actions, profile overrides, and auth state
  - `src/features/auth/__tests__/LoginScreen.test.tsx` — disabled Sign In button and in-button spinner while submitting
  - `src/features/auth/__tests__/ProfileScreen.test.tsx` — profile display/edit, logout confirmation/cancellation, and password validation/submission without Redux or MMKV password storage
  - `src/features/favourites/__tests__/favouritesSlice.test.ts` — pure `toggleFavourite`/`removeFavourite` reducers and listener-driven MMKV persistence
  - `src/features/theme/__tests__/themeSlice.test.ts` — pure theme reducers and listener-driven MMKV persistence
  - `src/features/recipes/__tests__/HomeScreen.test.tsx` — initial loading spinner, pagination, duplicate-ID filtering, refresh preservation, end state, and rapid `onEndReached` calls
  - `src/features/recipes/__tests__/DetailsScreen.test.tsx` — fetch-by-ID and favourite toggle behavior
  - `src/features/recipes/__tests__/RecipeCard.test.tsx` — concise, theme-aware derived recipe summary
  - `src/features/recipes/__tests__/localizeRecipe.test.ts` — curated recipe overrides for IDs 1–10 and pass-through for IDs outside 1–10
  - `__tests__/App.test.tsx` — Root `<App />` render smoke test

---

## Screenshots

| Screen | Preview | Description |
|--------|---------|-------------|
| **Welcome** | ![Welcome](docs/screenshots/welcome.png) | Editorial Ceylon Spice welcome screen with cuisine highlights and sign-in/account actions |
| **Login** | ![Login](docs/screenshots/login.png) | Branded sign-in form; the masked password shows the crossed-out eye (`eye-off`) state |
| **Register** | ![Register](docs/screenshots/register.png) | Account creation form with inline field layout and hidden-password eye state |
| **Home — Light** | ![Home — Light](docs/screenshots/home-light.png) | Shared header with user chip and theme toggle (no logout button), filters, and Sri Lankan recipe cards |
| **Home — Dark** | ![Home — Dark](docs/screenshots/home-dark.png) | Dark theme feed with the same clean shared header and recipe-card controls |
| **Details** | ![Details](docs/screenshots/recipe-details.png) | Sri Lankan Pol Roti recipe with quick stats, favourite action, and ingredients |
| **Favourites** | ![Favourites](docs/screenshots/favourites.png) | Offline saved-recipe list with remove controls and the shared user/theme header |
| **Profile** | ![Profile](docs/screenshots/profile.png) | Minimal profile summary without the member badge, plus personal details, account security, and quick controls |
| **Profile — Logout confirmation** | ![Logout confirmation](docs/screenshots/profile-logout-modal.png) | Theme-aware confirmation modal with Cancel and destructive Log Out actions |
| **Infinite Scroll** | ![Infinite Scroll](docs/screenshots/infinite-scroll.png) | Long paginated feed at the API end state, with the explicit “You've reached the end of the menu” indicator |

The three-minute demo video is not included in the repository.

---

## License

Private academic project (IN3210 Mobile Application Development).

See [AI_USAGE.md](AI_USAGE.md) for the AI assistance and engineering review log.
