# Mock Data Setup Guide

This document explains the mock data implementation for the Budget Manager frontend, allowing you to test the application without a backend API.

## Overview

The frontend now includes a complete mock data service that provides:
- Mock user accounts
- Sample transactions and budgets
- Categories with emoji icons
- Realistic financial data for testing

All mock data requests include a 300ms delay to simulate network latency, making the UI feel more realistic.

## Developer Account

A pre-configured developer account is available for testing:

**Username:** `developer`
**Password:** `developer123`
**Email:** `developer@budgetmanager.local`

### Quick Login

On the Login screen, you'll see a blue **"Demo Account"** section that displays the developer credentials. Click **"Use Demo Account"** to quickly populate the login form.

## Mock Data Structure

### Categories (10 total)

#### Expense Categories:
- **Groceries** (🛒) - Orange color
- **Dining Out** (🍽️) - Pink color
- **Transportation** (🚗) - Cyan color
- **Utilities** (💡) - Purple color
- **Entertainment** (🎬) - Indigo color
- **Shopping** (🛍️) - Rose color
- **Healthcare** (⚕️) - Red color

#### Income Categories:
- **Salary** (💼) - Green color
- **Freelance** (💻) - Lime color
- **Investment** (📈) - Teal color

### Transactions (12 total)

Sample transactions are provided for October 2024:
- Weekly grocery shopping ($85.50)
- Dinner with friends ($45.00)
- Gas for car ($50.00)
- Monthly salary ($5,000.00 - income)
- Electric bill ($150.00)
- Movie tickets ($25.00)
- Groceries and supplies ($62.30)
- Freelance project payment ($500.00 - income)
- New shoes ($120.00)
- Doctor visit ($75.00)
- Coffee and lunch ($35.50)
- Stock dividend ($200.00 - income)

**Summary:**
- Total Income: ~$5,700
- Total Expenses: ~$662.30
- Net Balance: ~$5,037.70

### Budgets (4 total)

Monthly budgets for October 2024:
- **Groceries:** $400
- **Dining Out:** $200
- **Transportation:** $300
- **Entertainment:** $150

**Total Monthly Budget:** $1,050

## Files Created/Modified

### New Files
- `frontend/src/services/mockData.ts` - Contains all mock data and helpers
- `MOCK_DATA_SETUP.md` - This documentation file

### Modified Files
- `frontend/src/services/api.ts` - Integrated mock data with API layer
- `frontend/src/screens/LoginScreen.tsx` - Added demo account display and quick-fill button

## Technical Implementation

### Using Mock Data

The mock data integration is controlled by a single flag in `api.ts`:

```typescript
const useMockData = true; // Set to false to use real backend
```

All API endpoints check this flag and return mock data when enabled. Each request includes a simulated 300ms delay via `mockDelay()`.

### Mock Data Functions

**`validateCredentials(username, password)`**
- Validates login credentials against mock users
- Returns user data and generated token on success
- Returns null if credentials don't match

**`generateMockToken(userId)`**
- Creates a unique mock JWT token for each login
- Token format: `mock_token_${userId}_${timestamp}`

**`mockDelay(ms)`**
- Simulates network latency (default 300ms)
- Makes the mock experience feel more realistic

## Switching to Real Backend

When your backend API is ready:

1. Open `frontend/src/services/api.ts`
2. Change line 31 from:
   ```typescript
   const useMockData = true;
   ```
   to:
   ```typescript
   const useMockData = false;
   ```
3. The API will now make real HTTP requests to your backend

No other changes are needed - all endpoint functions will use the `api` axios instance instead of mock data.

## Testing the App

### Navigation Flow

1. **Login Screen** → Enter developer credentials or use the demo button
2. **Dashboard** → See financial overview with sample data
3. **Transactions** → Browse all transactions with dates and amounts
4. **Budgets** → View budget allocation across categories
5. **Categories** → See all available expense and income categories

### Features to Test

- ✅ Login with developer account
- ✅ User registration (creates new mock user)
- ✅ Dashboard calculations (income, expenses, net balance)
- ✅ Budget utilization percentage
- ✅ Transaction filtering by category
- ✅ Budget and transaction CRUD operations (delete)
- ✅ Category list organization (expense vs. income)

## Extending Mock Data

To add more sample data:

1. Edit `frontend/src/services/mockData.ts`
2. Add entries to the respective mock arrays:
   - `mockUsers` - Add new user objects
   - `mockCategories` - Add new categories
   - `mockTransactions` - Add new transactions
   - `mockBudgets` - Add new budgets
3. Ensure IDs are unique and increment properly

### Example: Adding a New Transaction

```typescript
{
  id: 13,
  userId: 1,
  categoryId: 1,
  amount: 95.75,
  description: 'Organic groceries',
  date: new Date(2024, 9, 24).toISOString(),
  type: 'EXPENSE',
}
```

## Notes

- Mock data persists during the session but is reset on app restart
- Changes made in the app (creating/deleting items) are stored in memory only
- Refreshing the page will restore all original mock data
- Passwords are stored in plain text in mockData.ts (never do this in production!)

## Future Improvements

- [ ] Add export/import functionality to persist mock data
- [ ] Add more diverse transactions spanning multiple months
- [ ] Include example recurring transactions
- [ ] Add transaction tags and notes
- [ ] Create fixture data for different financial scenarios
