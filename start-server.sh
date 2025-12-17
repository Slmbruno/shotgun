#!/bin/bash

# Shotgun Internal Server Startup Script
# This script helps you start the Shotgun applications on your internal server

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

echo "🚀 Starting Shotgun Internal Server Setup..."
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "❌ Error: .env file not found!"
    echo "Please create a .env file with the required environment variables."
    echo "See SETUP.md for details."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1,2)
REQUIRED_VERSION="20.18"

if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$NODE_VERSION" | sort -V | head -n1)" != "$REQUIRED_VERSION" ]; then
    echo "❌ Error: Node.js version $NODE_VERSION is too old. Required: >= $REQUIRED_VERSION"
    exit 1
fi

# Check pnpm
if ! command -v pnpm &> /dev/null; then
    echo "❌ Error: pnpm is not installed. Install it with: npm install -g pnpm"
    exit 1
fi

echo "✅ Prerequisites check passed"
echo ""

# Ask user what they want to do
echo "What would you like to do?"
echo "1) Build for production and start"
echo "2) Start in development mode"
echo "3) Build only (don't start)"
read -p "Enter choice [1-3]: " choice

case $choice in
    1)
        echo ""
        echo "📦 Building applications for production..."
        pnpm build
        
        if [ $? -eq 0 ]; then
            echo ""
            echo "✅ Build successful!"
            echo ""
            echo "🚀 Starting production servers..."
            echo "   - Next.js App: http://localhost:3000"
            echo "   - Landing Page: http://localhost:3001"
            echo ""
            echo "Press Ctrl+C to stop the servers"
            echo ""
            
            # Start both apps in background
            pnpm --filter @shotgun/nextjs start &
            NEXTJS_PID=$!
            pnpm --filter @shotgun/landing start &
            LANDING_PID=$!
            
            # Wait for interrupt
            trap "kill $NEXTJS_PID $LANDING_PID 2>/dev/null; exit" INT TERM
            wait
        else
            echo "❌ Build failed. Please check the errors above."
            exit 1
        fi
        ;;
    2)
        echo ""
        echo "🔧 Starting in development mode..."
        echo "   - Next.js App: http://localhost:3000"
        echo "   - Landing Page: http://localhost:3001"
        echo ""
        echo "Press Ctrl+C to stop the servers"
        echo ""
        pnpm dev:next
        ;;
    3)
        echo ""
        echo "📦 Building applications..."
        pnpm build
        if [ $? -eq 0 ]; then
            echo "✅ Build successful!"
        else
            echo "❌ Build failed. Please check the errors above."
            exit 1
        fi
        ;;
    *)
        echo "Invalid choice. Exiting."
        exit 1
        ;;
esac

