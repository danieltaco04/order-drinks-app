# Mobile – Drink Ordering (Expo)

The phone app version of the drink ordering app, built with React Native and Expo. It has the same screens, look and languages as the website in `../frontend`, and it talks to the same backend in `../backend`.

## Run it in Expo Go

1. Install **Expo Go** on your phone from the App Store or Google Play.
2. Set up the backend once (see the [main README](../README.md#first-time-setup)).
3. From the project folder, run:

   ```bash
   ./dev.sh --mobile
   ```

4. Scan the QR code. On iPhone, use the Camera app; on Android, use Expo Go.

Your phone and computer must be on the same Wi-Fi.

To run it without `dev.sh`, start the backend so phones can reach it, then start Expo:

```bash
cd backend && .venv/bin/uvicorn main:app --reload --host 0.0.0.0 --port 8000
cd mobile && npm install && npx expo start
```

## How it finds the backend

The app uses the computer that's running Expo, on port 8000. Expo already knows that computer's address, so you don't need to set anything.

To use a different backend, for example a deployed one, copy `.env.example` to `.env` and set:

```
EXPO_PUBLIC_API_BASE=https://your-backend.example.com
```

Then restart Expo. The phone app ignores the backend's `ALLOWED_ORIGINS`; that setting only applies to browsers.

## Files

```
App.tsx                  navigation and toast messages
src/
  api.ts                 API client, finds the backend's address, stores the login token
  i18n.ts                sets up translations from ../shared/translations.ts
  theme.ts               colours that match the website
  navigation.ts          screen names and their parameters
  components/            Header, DrinkCard, QuantityStepper, ui.tsx (Button, Chip, Card, Input, Badge)
  screens/               Cover, Menu, Confirm, Bartender
metro.config.js          lets the app import from ../shared
```

The drink menu and all text come from [`../shared/`](../shared), so a change there updates both the website and this app. The bartender login token is kept in the phone's secure storage.

## Scripts

| Command | What it does |
| --- | --- |
| `npx expo start` | Start the development server and show the QR code |
| `npx tsc --noEmit` | Check types |
| `npx expo-doctor` | Check the Expo setup for problems |

## Troubleshooting

| Problem | Fix |
| --- | --- |
| Orders fail with "Something went wrong", or the bartender screen says it "Can't reach the server" | Make sure the backend was started with `--host 0.0.0.0` (`./dev.sh --mobile` does this), and that the phone and computer are on the same Wi-Fi. |
| The QR code won't connect | Run `npx expo start --tunnel`. Then the backend isn't reachable by local address either, so set `EXPO_PUBLIC_API_BASE` to a URL the phone can reach. |
| Expo Go says the project needs a newer SDK | Update Expo Go from the app store. This project uses Expo SDK 58. |
