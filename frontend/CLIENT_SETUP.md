# Budget Manager Client - Setup Guide

## Quick Start

This is a minimal working setup for the Budget Manager React Native app using Expo.

### Pages Included

1. **LoginScreen** - User authentication (login/register)
2. **DashboardScreen** - Overview of balance, budgets, and recent transactions
3. **TransactionsScreen** - List and manage all transactions
4. **CategoriesScreen** - View spending/income categories
5. **BudgetsScreen** - Manage budget limits

### Project Structure

```
├── App.tsx                      # Main app component
├── src/
│   ├── components/              # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   └── Card.tsx
│   ├── context/
│   │   └── AuthContext.tsx      # Authentication state management
│   ├── navigation/
│   │   └── AppNavigator.tsx     # Navigation configuration
│   ├── screens/                 # App screens
│   │   ├── LoginScreen.tsx
│   │   ├── DashboardScreen.tsx
│   │   ├── TransactionsScreen.tsx
│   │   ├── CategoriesScreen.tsx
│   │   └── BudgetsScreen.tsx
│   ├── services/
│   │   └── api.ts               # Axios API service
│   └── types/
│       └── index.ts             # TypeScript types
```

## Installation

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Backend URL

Edit `.env` file:
```
API_BASE_URL=http://localhost:8080/api
```

For testing on physical devices, replace `localhost` with your computer's IP address:
```
API_BASE_URL=http://192.168.1.100:8080/api
```

### 3. Create Asset Placeholders

The app expects some assets. Create simple placeholders:

```bash
mkdir -p assets
# You can add placeholder images later, or the app will work without them
```

## Running the App

### Start the Development Server

```bash
npm start
```

Or directly with expo:
```bash
npx expo start
```

### Testing on Different Platforms

**Web:**
```bash
npx expo start --web
# Or press 'w' in the terminal
```

**iOS (with Expo Go app):**
1. Install Expo Go from App Store
2. Scan QR code from terminal

**Android (with Expo Go app):**
1. Install Expo Go from Google Play
2. Scan QR code from terminal

## Features

### Implemented
- ✅ User authentication (login/register)
- ✅ Dashboard with balance overview
- ✅ Transaction listing and deletion
- ✅ Category viewing
- ✅ Budget management
- ✅ Cross-platform support (Web, iOS, Android)
- ✅ API integration with backend

### Not Yet Implemented (Future)
- Adding new transactions
- Adding new categories
- Adding new budgets
- Editing transactions/budgets
- Date filtering
- Charts and visualizations
- Complex budget analysis feature

## Troubleshooting

### Cannot connect to backend
- Make sure backend server is running on port 8080
- If testing on physical device, use your computer's IP address in `.env`
- Check firewall settings

### TypeScript errors
- These are expected until you run `npm install`
- TypeScript will resolve types once dependencies are installed

### Module not found errors
- Run `npm install` to install all dependencies
- Clear cache: `npx expo start -c`

## Next Steps

1. Install dependencies: `npm install`
2. Start backend server (see server README)
3. Run the app: `npm start`
4. Test login/register functionality
5. Add sample data through the backend
6. Test all screens

## Notes

This is a **minimal working setup** designed to:
- Be easy to debug
- Have clear separation of concerns
- Support iterative development
- Work cross-platform from day one

You can now add features incrementally without breaking existing functionality.
