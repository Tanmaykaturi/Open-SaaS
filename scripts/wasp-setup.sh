#!/bin/bash

# OpenSaaS Wasp UI Setup Script

set -e

APP_DIR="open-saas/template/app"

echo "------------------------------------------------"
echo "🚀 Setting up OpenSaaS Wasp UI..."
echo "------------------------------------------------"

# 1. Check for Wasp
if ! command -v wasp &> /dev/null; then
    echo "Wasp not found. Installing Wasp..."
    curl -sSL https://get.wasp-lang.dev/installer.sh | sh
    export PATH="$PATH:$HOME/.local/bin"
else
    echo "✅ Wasp is already installed."
fi

# 2. Check for Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Error: Node.js is required but not installed."
    exit 1
fi

# 3. Enter App Directory
if [ -d "$APP_DIR" ]; then
    cd "$APP_DIR"
else
    echo "❌ Error: Could not find app directory at $APP_DIR"
    exit 1
fi

# 4. Environment Variables
if [ ! -f ".env.server" ]; then
    echo "Creating .env.server from example..."
    cp .env.server.example .env.server
    echo "⚠️  Action Required: Please update .env.server with your credentials (database, provisioner URL, etc.)"
fi

# 5. Database Setup (Local development)
echo "------------------------------------------------"
echo "✅ Setup Complete!"
echo "------------------------------------------------"
echo "To run the application locally:"
echo "1. Start the database (if using local PG):  wasp db start"
echo "2. Run the application:                    wasp start"
echo "------------------------------------------------"
