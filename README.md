# Fernly 🌿

Fernly is a mobile plant-care app built with [Expo](https://expo.dev) and React Native. Add the plants you own, keep track of your garden, and get reminders so you never forget to water them.

## Features

- Onboarding flow and sign-up
- Add plants to your personal garden from a plant catalog
- Plant detail screens
- Care reminders
- Profile tab
- Runs on iOS, Android, and web

## Tech stack

- [Expo](https://expo.dev) SDK 58 with [Expo Router](https://docs.expo.dev/router/introduction) (file-based routing)
- React Native 0.88 and React 19
- TypeScript
- React Native Reanimated, Gesture Handler, and SVG
- AsyncStorage for local persistence

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org) (LTS recommended)
- [Git](https://git-scm.com)
- One of the following to run the app:
  - [Expo Go](https://expo.dev/go) on your phone (quickest way to try it)
  - An [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/) or [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)

### Clone and run

```bash
# 1. Clone the repository
git clone https://github.com/AbdirashidMohamedIsse/Fernly.git
cd Fernly

# 2. Install dependencies
npm install

# 3. Start the dev server
npx expo start
```

Then, in the terminal output:

- Scan the QR code with Expo Go (Android) or the Camera app (iOS), or
- Press `a` for an Android emulator, `i` for an iOS simulator, or `w` for the web.

> If some native modules don't work in Expo Go, create a development build:
> `npx expo run:android` or `npx expo run:ios`.

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the Expo dev server |
| `npm run android` | Start and open on Android |
| `npm run ios` | Start and open on iOS |
| `npm run web` | Start and open in the browser |
| `npm run lint` | Lint the project |
| `npx tsc --noEmit` | Type-check the project |

## Project structure

```
src/
├── app/          # Screens and routes (Expo Router)
│   ├── (auth)/   # Sign-up
│   ├── (tabs)/   # Home, reminders, profile
│   ├── plant/    # Plant detail
│   ├── add-plant.tsx
│   └── onboarding.tsx
├── components/   # Reusable UI components
├── content/      # Static content (onboarding slides)
├── data/         # Plant data
├── hooks/        # Custom hooks
├── state/        # App state (garden, session, onboarding, toast)
├── utils/        # Helpers
└── theme.ts      # Colors, fonts, and design tokens
assets/           # Images and icons
```

## Building with EAS

Cloud builds are configured in `eas.json`:

```bash
npx eas-cli@latest build --profile development --platform android
```

See the [EAS Build docs](https://docs.expo.dev/build/introduction/) for details.

## Contributing

1. Fork the repo and create a branch: `git checkout -b feature/my-feature`
2. Make your changes, then run `npm run lint` and `npx tsc --noEmit`
3. Commit and push your branch, then open a pull request

## License

Released under the [MIT License](LICENSE).
