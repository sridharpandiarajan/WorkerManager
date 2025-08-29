#!/bin/bash
echo "Starting build script..."

# Exit on error
set -e

# Install dependencies
npm install

# Build the app
npm run build

echo "Build completed successfully!"
