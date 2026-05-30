# Task Manager

Mobile task management application for field employees built with React Native and Expo.

## Features

- Create, view, update, and delete tasks
- Task status management (New, In Progress, Completed, Cancelled)
- Date and time scheduling with validation
- Location tracking for each task
- Bilingual interface (English/Russian)
- Persistent local storage
- Sort tasks by date added or status
- Modern, high-contrast UI optimized for outdoor use

## Tech Stack

- **Framework**: Expo SDK 54, React Native
- **Language**: TypeScript (strict mode)
- **State Management**: Zustand with AsyncStorage persistence
- **Navigation**: React Navigation (native stack)
- **Styling**: React Native StyleSheet
- **Animations**: React Native Reanimated
- **Date Handling**: date-fns
- **Icons**: Expo Vector Icons

## Installation

```bash
npm install
```

## Running the App

```bash
npx expo start
```

Scan the QR code with Expo Go (Android/iOS) or press `a` for Android emulator / `i` for iOS simulator.

## Building APK

```bash
eas build -p android --profile preview
```

## Project Structure

```
src/
├── components/     # Reusable UI components
├── screens/        # Screen components
├── store/          # Zustand state management
├── types/          # TypeScript type definitions
└── utils/          # Helper functions and constants
```

## Author

Ilya — [github.com/golyb11](https://github.com/golyb11)

## License

MIT
