# Ceylon Spice

A React Native TypeScript mobile recipe discovery app featuring curated Sri Lankan, Indian, and Italian dishes alongside DummyJSON international recipes.

## Project Overview

Ceylon Spice is a beautifully crafted recipe app that combines authentic Sri Lankan cuisine with global flavors. Built with React Native 0.88, TypeScript, and Redux Toolkit, it offers a seamless user experience with offline capabilities and polished UI.

## Core Features Implemented

### Authentication & Persistent Session
- **Login/Register screens** with Zod validation for form inputs
- **DummyJSON `/auth/login` integration** for user authentication
- **Demo credentials**: `emilys` / `emilyspass`
- **Secure token persistence** via `react-native-keychain`
- Branded header with Ceylon Spice identity on auth screens

### Recipe Feed with Infinite Scroll
- **RTK Query paginated fetching** with `limit=10` and `skip` parameters
- **Curated localization** for recipe IDs 1–10 (Sri Lankan, Indian, Italian dishes)
- **ID deduplication** to prevent duplicate recipe cards during fast scrolling
- **RefreshControl pull-to-refresh** for manual feed updates
- **End-of-list state** with "You've reached the end of the menu" message
- Loading indicator with "Loading more recipes..." text during pagination

### Recipe Details Screen
- **Typed route parameter navigation** (`recipeId`) using React Navigation
- **Single-recipe RTK Query fetch** via `getRecipeById` endpoint
- **Nutritional/time metric cards** (Total Time, Servings, Calories, Rating)
- **Ingredients list** with bullet indicators in elevated surface card
- **Step-by-step instructions** with circular numbered badges
- **Favourite heart button** with visual highlighting when saved

### Favourites & Offline Persistence
- **Redux Toolkit `favouritesSlice`** for state management
- **`react-native-mmkv` storage** for offline persistence across app restarts
- **Dedicated Favourites screen** with FlatList of saved recipes
- **Remove button** for each favourited recipe
- **Empty state** with helpful message when no favourites saved

## Architecture & Folder Structure

```
src/
├── app/
│   ├── hooks.ts              # Typed Redux hooks (useAppDispatch, useAppSelector)
│   ├── navigation/
│   │   ├── MainTabs.tsx       # Bottom tab navigator (Home, Favourites)
│   │   ├── HomeStackNavigator.tsx  # Stack for Home and Details
│   │   └── types.ts          # Navigation type definitions
│   └── store.ts              # Redux store configuration
├── features/
│   ├── auth/
│   │   ├── authSlice.ts      # Redux auth state (user, token, isAuthenticated)
│   │   ├── LoginScreen.tsx   # Login form with Zod validation
│   │   └── RegisterScreen.tsx  # Registration form with Zod validation
│   ├── favourites/
│   │   ├── favouritesSlice.ts    # Redux favourites state with MMKV sync
│   │   ├── favouritesStorage.ts  # MMKV storage helpers
│   │   └── FavouritesScreen.tsx  # Favourites list with remove action
│   └── recipes/
│       ├── recipesApi.ts      # RTK Query API (getRecipes, getRecipeById)
│       ├── types.ts          # Recipe and RecipesResponse interfaces
│       ├── localizeRecipe.ts # Curated recipe data for IDs 1-10
│       ├── HomeScreen.tsx    # Infinite scroll recipe feed
│       ├── DetailsScreen.tsx # Single recipe details
│       └── RecipeCard.tsx    # Reusable recipe card component
└── shared/
    ├── api/
    │   └── config.ts         # API base URL configuration
    ├── components/
    │   └── PlaceholderScreen.tsx  # Generic placeholder component
    └── theme/
        ├── colors.ts         # Color palette (primary, surface, text, etc.)
        ├── spacing.ts        # Spacing values and touch target constants
        ├── typography.ts     # Font styles (title, heading, body, caption)
        └── index.ts          # Theme exports
```

## Tech Stack

- **React Native**: 0.88.1
- **TypeScript**: 6.0.3
- **Redux Toolkit**: 2.16.0
- **React Navigation**: 7.x (Bottom Tabs, Native Stack)
- **RTK Query**: Built-in with Redux Toolkit
- **React Hook Form**: 7.92.0 with Zod resolvers
- **react-native-keychain**: 11.0.0 (secure token storage)
- **react-native-mmkv**: 4.3.2 (offline persistence)
- **react-native-vector-icons**: 10.3.0 (Feather icons)
- **Zod**: 4.6.7 (schema validation)

## Setup & Run Instructions

### Prerequisites

- Node.js >= 22.11.0
- Android Studio (for Android) or Xcode (for iOS)
- React Native development environment set up

### Installation

1. Install dependencies:
```sh
npm install
```

2. Start Metro bundler with cache reset:
```sh
npx react-native start --reset-cache
```

3. In a new terminal, run on Android:
```sh
npx react-native run-android
```

Or on iOS (after installing pods):
```sh
cd ios && pod install && cd ..
npx react-native run-ios
```

### Code Quality Checks

Run linting:
```sh
npm run lint
```

Run TypeScript type checking:
```sh
npx tsc --noEmit
```

## Screenshots

| Screen | Description |
|--------|-------------|
| ![Login](docs/screenshots/login.png) | Login screen with branded header and form validation |
| ![Home](docs/screenshots/home.png) | Recipe feed with infinite scroll and pull-to-refresh |
| ![Details](docs/screenshots/details.png) | Recipe details with metrics, ingredients, and instructions |
| ![Favourites](docs/screenshots/favourites.png) | Saved favourites list with remove action |

## API Integration

The app uses the DummyJSON API for both authentication and recipe data:

- **Auth**: `https://dummyjson.com/auth/login`
- **Recipes**: `https://dummyjson.com/recipes?limit={limit}&skip={skip}`
- **Recipe by ID**: `https://dummyjson.com/recipes/{id}`

## Theme System

The app uses a centralized theme system with consistent tokens:

- **Colors**: Primary accent, surface backgrounds, text hierarchy, borders
- **Spacing**: xs, sm, md, lg, xl with MIN_TOUCH_TARGET (48dp)
- **Typography**: title, heading, body, caption styles
- **Radius**: sm, md, lg for consistent corner rounding

## License

Private project.
