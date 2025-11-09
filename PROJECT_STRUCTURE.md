# Budget Manager Frontend - Project Structure

```
budget-manager-bie-tjv/
│
├── 📄 Configuration Files
│   ├── package.json           # Dependencies & scripts
│   ├── tsconfig.json          # TypeScript config
│   ├── app.json               # Expo configuration
│   ├── babel.config.js        # Babel + NativeWind
│   ├── tailwind.config.js     # Tailwind CSS
│   ├── .env                   # Environment variables
│   └── .gitignore            # Git ignore rules
│
├── 📄 Entry Point
│   └── App.tsx                # Main app component
│
├── 📁 src/
│   │
│   ├── 📁 types/
│   │   └── index.ts           # TypeScript interfaces
│   │                          # (User, Category, Transaction, Source, etc.)
│   │
│   ├── 📁 services/
│   │   └── api.ts             # Axios API client
│   │                          # ├── userApi
│   │                          # ├── categoryApi
│   │                          # ├── transactionApi
│   │                          # └── sourceApi
│   │
│   ├── 📁 context/
│   │   └── AuthContext.tsx    # Auth state management
│   │                          # ├── login()
│   │                          # ├── logout()
│   │                          # ├── register()
│   │                          # └── user state
│   │
│   ├── 📁 components/
│   │   ├── Button.tsx         # Reusable button component
│   │   ├── Input.tsx          # Text input with validation
│   │   ├── Card.tsx           # Container component
│   │   └── index.ts           # Component exports
│   │
│   ├── 📁 screens/
│   │   ├── LoginScreen.tsx    # 🔐 Auth (login/register)
│   │   ├── DashboardScreen.tsx # 📊 Main overview
│   │   ├── TransactionsScreen.tsx # 💰 Transaction list
│   │   ├── CategoriesScreen.tsx # 🏷️  Category list
│   │   ├── SourcesScreen.tsx  # 💳 Money source management
│   │   └── index.ts           # Screen exports
│   │
│   └── 📁 navigation/
│       └── AppNavigator.tsx   # Navigation setup
│                              # ├── Stack Navigator (Auth)
│                              # └── Tab Navigator (Main App)
│
├── 📁 assets/
│   └── .gitkeep              # Placeholder for images
│
└── 📄 Documentation
    ├── README.md              # Original project specs
    ├── CLIENT_SETUP.md        # Setup instructions
    ├── FRONTEND_SUMMARY.md    # Complete feature list
    └── setup.sh              # Quick start script
```

## 🔄 Data Flow

```
User Action (Screen)
    ↓
API Service (services/api.ts)
    ↓
Backend Server (Spring Boot)
    ↓
Database (PostgreSQL)
    ↓
API Response
    ↓
Update Component State
    ↓
Re-render UI
```

## 🗺️ Navigation Structure

```
App
└── AuthProvider (Context)
    └── NavigationContainer
        │
        ├── If NOT logged in:
        │   └── Stack.Navigator
        │       └── LoginScreen
        │
        └── If logged in:
            └── Stack.Navigator
                └── Tab.Navigator
                    ├── Dashboard Tab (🏠)
                    ├── Transactions Tab (📝)
                    ├── Categories Tab (🏷️)
                    └── Sources Tab (💳)
```

## 📱 Screen Hierarchy

```
LoginScreen (Unauthenticated)
    └── Form: username, password, [email]
    └── Toggle: Login ↔️ Register

DashboardScreen (Home Tab)
    ├── Balance Card
    │   ├── Total Income
    │   ├── Total Expenses
    │   └── Net Balance
    ├── Money Sources Card
    │   ├── Total Sources
    │   └── Spending by Source
    └── Recent Transactions Card
        └── Last 5 transactions

TransactionsScreen (Transactions Tab)
    └── Transaction List
        └── For each transaction:
            ├── Description
            ├── Category & Date
            ├── Money Source (icon + name)
            ├── Amount (colored)
            └── Delete Button

CategoriesScreen (Categories Tab)
    ├── Expense Categories Section
    │   └── Cards with color indicator
    └── Income Categories Section
        └── Cards with color indicator

SourcesScreen (Sources Tab)
    └── Money Sources List
        └── For each source:
            ├── Icon & Name
            ├── Date Added
            ├── Color Indicator
            └── Delete Button
```

## 🎨 Component Composition

```
Screen
└── ScrollView/View
    ├── Header (colored background)
    │   ├── Title
    │   └── Subtitle (optional)
    │
    └── Content Area
        └── Multiple Cards
            ├── Card (white background, shadow)
            │   ├── Text elements
            │   ├── Buttons
            │   └── Custom layout
            │
            └── Card
                └── ...
```

## 🔐 Authentication Flow

```
1. App Start
   └── Check: user in AuthContext?
       │
       ├── NO → Show LoginScreen
       │   └── User enters credentials
       │       └── Call api.login()
       │           └── Save user + token
       │               └── Navigate to MainTabs
       │
       └── YES → Show MainTabs
           └── Token included in all API calls
```

## 🌐 API Integration Points

```
LoginScreen
└── POST /api/auth/login
└── POST /api/users (register)

DashboardScreen
├── GET /api/transactions?userId={id}
├── GET /api/sources?userId={id}
└── GET /api/categories

TransactionsScreen
├── GET /api/transactions?userId={id}
├── GET /api/categories
├── GET /api/sources?userId={id}
└── DELETE /api/transactions/{id}

CategoriesScreen
└── GET /api/categories

SourcesScreen
├── GET /api/sources?userId={id}
└── DELETE /api/sources/{id}
```

## 🎯 Component Reusability

```
Button Component
├── Used in: All screens
├── Variants: primary, secondary, danger
└── States: normal, disabled, loading

Input Component
├── Used in: LoginScreen (future: forms)
├── Features: label, error, validation
└── Types: text, email, password, numeric

Card Component
├── Used in: Dashboard, Transactions, Categories, Budgets
└── Purpose: Consistent container styling
```

## 📦 Key Dependencies

```
Core Framework
├── react-native (0.73.2)
├── react (18.2.0)
└── expo (~50.0.0)

Navigation
├── @react-navigation/native
├── @react-navigation/native-stack
└── @react-navigation/bottom-tabs

API & HTTP
└── axios

Styling
└── nativewind (Tailwind for RN)

Icons
└── @expo/vector-icons

TypeScript
└── typescript (5.3.0)
```

## 🚀 Build & Run Commands

```bash
# Install dependencies
npm install

# Start development server
npm start
# or
npx expo start

# Start specific platform
npm run web      # Web browser
npm run ios      # iOS simulator
npm run android  # Android emulator

# Clear cache and restart
npx expo start -c
```

## 📏 Code Statistics

| Category | Count | Lines |
|----------|-------|-------|
| Screens | 5 | ~800 |
| Components | 3 | ~200 |
| Services | 1 | ~150 |
| Context | 1 | ~70 |
| Navigation | 1 | ~65 |
| Types | 1 | ~50 |
| Config Files | 6 | ~100 |
| **Total** | **18** | **~1,435** |

## 🎨 Color Scheme

```typescript
Primary: '#3b82f6'    // Blue - Headers, buttons
Success: '#10b981'    // Green - Income
Danger:  '#ef4444'    // Red - Expenses, delete
Gray-50: '#f9fafb'    // Background
Gray-100: '#f3f4f6'   // Container background
Gray-200: '#e5e7eb'   // Borders
Gray-600: '#4b5563'   // Secondary text
Gray-900: '#111827'   // Primary text
```
