#!/bin/bash

# Expense Tracker Client - Quick Start Script

echo "🚀 Expense Tracker Client Setup"
echo "================================"
echo ""

# Change to frontend directory
cd frontend || { echo "❌ Frontend directory not found"; exit 1; }

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
    
    if [ $? -ne 0 ]; then
        echo "❌ Failed to install dependencies"
        exit 1
    fi
    
    echo "✅ Dependencies installed successfully"
    echo ""
else
    echo "✅ Dependencies already installed"
    echo ""
fi

# Check if backend is accessible
echo "🔍 Checking backend connection..."
BACKEND_URL=$(grep API_BASE_URL ../.env | cut -d '=' -f2)
echo "   Backend URL: $BACKEND_URL"
echo ""

# Display instructions
echo "📱 Ready to start the app!"
echo ""
echo "Next steps:"
echo "  1. Make sure your backend server is running"
echo "  2. Run: npm start (or npx expo start)"
echo "  3. Press 'w' for web, or scan QR code for mobile"
echo ""
echo "📚 For more details, see:"
echo "  - CLIENT_SETUP.md - Detailed setup guide"
echo "  - FRONTEND_SUMMARY.md - Complete feature list"
echo ""

# Offer to start the server
read -p "Would you like to start the development server now? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Starting Expo development server..."
    npm start
fi
