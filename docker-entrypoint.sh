#!/bin/sh
set -e

# Ensure data directory exists
mkdir -p /app/data

# Run database migrations
npx drizzle-kit push --config /app/drizzle.config.ts

# Start the Next.js server
exec node server.js
