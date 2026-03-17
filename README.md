# RNTemplate

React Native 0.82 + TypeScript template with MobX, Axios, AsyncStorage.

## Quick Start

```bash
# Install dependencies
yarn install

# iOS (macOS only)
cd ios && pod install && cd ..
yarn ios

# Android
yarn android

# Web
yarn web
```

## Tech Stack

- React Native 0.82
- TypeScript
- MobX (state management)
- Axios (HTTP client)
- AsyncStorage (local storage)
- react-native-web (Web support)

## Project Structure

```
src/
  components/   # Reusable UI components
  config/       # App configuration
  screens/      # Screen components
  services/     # API services & storage
  stores/       # MobX stores
  types/        # TypeScript type definitions
  utils/        # Utility functions
```
