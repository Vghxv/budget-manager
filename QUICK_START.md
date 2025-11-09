# 🚀 Quick Start Guide - Budget Manager Frontend

## ⚡ TL;DR

```bash
# 1. Install dependencies
npm install

# 2. Configure backend URL in .env (already set to localhost:8080)
# If testing on phone, change to your computer's IP

# 3. Start the app
npm start

# 4. Press 'w' for web, or scan QR for mobile
```

## 📋 Pre-flight Checklist

- [ ] Node.js 18+ installed (`node --version`)
- [ ] Backend server running on port 8080
- [ ] `.env` file has correct API URL
- [ ] For mobile testing: Computer and phone on same WiFi

## 🎯 What You Can Do Right Now

After `npm install` and `npm start`:

1. **Test Login** ✅
   - Try to login (backend should have users)
   - Or register a new account
   
2. **View Dashboard** ✅
   - See balance overview
   - View money sources and spending by source
   - Check recent transactions
   
3. **Browse Transactions** ✅
   - View all transactions
   - See money source information
   - Delete transactions
   
4. **Explore Categories** ✅
   - See expense categories
   - See income categories
   
5. **Manage Money Sources** ✅
   - View all money sources
   - Delete sources

## 🚫 What You Can't Do Yet

These features are intentionally minimal:

- ❌ Add new transactions (no form yet)
- ❌ Add new categories (no form yet)
- ❌ Add new sources (no form yet)
- ❌ Edit existing items (no edit screens)
- ❌ Filter by date range
- ❌ View charts/graphs
- ❌ Search or sort

**This is by design** - easier to build incrementally!

## 📁 Files You'll Edit Most

```
src/screens/        # Add forms and edit screens
src/components/     # Add new reusable components
src/services/api.ts # Already has all API calls ready
```

## 🐛 Debugging Tips

### TypeScript Errors?
→ Run `npm install` first

### Can't Connect to Backend?
→ Check backend is running: `curl http://localhost:8080/api/categories`
→ For mobile: Use your computer's IP in `.env`

### Blank Screen?
→ Check browser console / Metro bundler logs
→ API might be failing - check network tab

### Build Errors?
→ Clear cache: `npx expo start -c`
→ Delete node_modules and reinstall

## 📱 Testing on Different Devices

### Web Browser (Easiest)
```bash
npm start
# Press 'w'
# Opens http://localhost:19006
```

### iPhone
1. Install "Expo Go" from App Store
2. `npm start`
3. Scan QR code with Camera app
4. Opens in Expo Go

### Android
1. Install "Expo Go" from Play Store
2. `npm start`
3. Scan QR code with Expo Go app
4. Opens in Expo Go

## 🔧 Common Commands

```bash
# Start development server
npm start

# Start for web only
npm run web

# Clear cache and restart
npx expo start -c

# Check for issues
npm run lint   # (if configured)

# Build for production (later)
npx expo build:web
```

## 🎨 Adding a New Screen (Example)

1. Create file: `src/screens/AddTransactionScreen.tsx`
2. Add to navigation: `src/navigation/AppNavigator.tsx`
3. Use existing components: `Button`, `Input`, `Card`
4. Call API: `transactionApi.create()`
5. Navigate back on success

## 📦 Adding a New Component (Example)

1. Create file: `src/components/TransactionForm.tsx`
2. Define props interface
3. Use existing styling patterns
4. Export in `src/components/index.ts`
5. Import and use in screens

## 🌐 API is Already Connected

All these work (once backend is running):

```typescript
import { userApi, categoryApi, transactionApi, budgetApi } from '../services/api';

// Examples:
await categoryApi.getAll()
await transactionApi.create({ ...data })
await budgetApi.delete(id)
```

## 📚 Documentation Files

- `README.md` - Original project requirements
- `CLIENT_SETUP.md` - Detailed setup guide
- `FRONTEND_SUMMARY.md` - Complete feature list
- `PROJECT_STRUCTURE.md` - Visual architecture
- `QUICK_START.md` - This file!

## ✅ Success Indicators

You'll know it's working when:

1. ✅ `npm install` completes without errors
2. ✅ `npm start` shows QR code and URL
3. ✅ Web browser opens and shows login screen
4. ✅ You can login with test credentials
5. ✅ Dashboard shows data from backend

## 🎯 Next Development Steps

Suggested order:

1. ✅ Get basic app running (you're here!)
2. ➡️ Add "Create Transaction" form
3. ➡️ Add "Create Source" form
4. ➡️ Add "Create Category" form
5. ➡️ Add edit functionality
6. ➡️ Add date filtering
7. ➡️ Add charts (recharts or victory-native)
8. ➡️ Add complex spending analysis feature by source

## 💡 Pro Tips

- **Use hot reload** - Save files and see changes instantly
- **Check logs** - Metro bundler shows all errors
- **Use debugger** - Press `j` in terminal for Chrome DevTools
- **Test on web first** - Easier to debug than mobile
- **One feature at a time** - Don't break working code

## 🆘 Need Help?

1. Check logs in terminal (Metro bundler)
2. Check browser console (F12)
3. Review documentation files
4. Check API responses in Network tab
5. Verify backend is returning correct data

## 🎉 You're Ready!

This is a **minimal working setup** that's easy to:
- ✅ Understand
- ✅ Debug
- ✅ Extend
- ✅ Test

Now run `npm install` and `npm start` to begin! 🚀
