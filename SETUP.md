# Shotgun Internal Server Setup Guide

This guide will help you set up and run the Shotgun project on your internal server.

## Prerequisites

- **Node.js**: >= 20.18.1
- **pnpm**: ^9.14.2
- **Environment Variables**: All required credentials (see below)

## Quick Start

1. **Install dependencies** (if not already installed):
   ```bash
   pnpm install
   ```

2. **Configure environment variables**:
   Edit the `.env` file in the root directory with your actual credentials.

3. **Start the server**:
   ```bash
   ./start-server.sh
   ```
   Or manually:
   ```bash
   # For production
   pnpm build
   pnpm --filter @shotgun/nextjs start &
   pnpm --filter @shotgun/landing start &
   
   # For development
   pnpm dev:next
   ```

## Required Environment Variables

### Server-side (not exposed to client):
- `AUTH_USERNAME` - Authentication username
- `AUTH_PASSWORD` - Authentication password  
- `REQUIRE_AUTH` - Set to "true" or "false"

### Next.js App (Port 3000) - Client-side:
- `NEXT_PUBLIC_PULSAR_BASE_URL` - (Optional) Pulsar API base URL (e.g., `https://api.pulsar.example.com`)
- `NEXT_PUBLIC_PULSAR_API_URL` - (Optional) Pulsar API URL (e.g., `https://api.pulsar.example.com/v1`)
- `NEXT_PUBLIC_PULSAR_AUTH_TOKEN` - (Optional) Pulsar auth token
- `NEXT_PUBLIC_CURRENCY_API_URL` - (Optional) Custom currency API URL. If not provided, defaults to Pulsar API (`https://api.pulsar.finance/v1/currency/all`)
- `NEXT_PUBLIC_ABLY_API_KEY` - Ably API key for real-time features
- `NEXT_PUBLIC_API_URL` - Main API URL
- `NEXT_PUBLIC_SPOT_API_PATH` - Spot API path (e.g., `/spot`)
- `NEXT_PUBLIC_PERPS_API_PATH` - Perps API path (e.g., `/perps`)
- `NEXT_PUBLIC_SOLANA_API_PATH` - Solana API path (e.g., `/solana`)
- `NEXT_PUBLIC_EXECUTION_API_PATH` - Execution API path (e.g., `/execution`)
- `NEXT_PUBLIC_TRENCHES_API_PATH` - Trenches API path (e.g., `/trenches`)
- `NEXT_PUBLIC_APP_URL` - Main app URL (e.g., `http://localhost:3000` or your server URL)
- `NEXT_PUBLIC_LANDING_URL` - Landing page URL (e.g., `http://localhost:3001` or your server URL)
- `NEXT_PUBLIC_FUN_KEY` - Fun API key
- `NEXT_PUBLIC_AUTH0_DOMAIN` - Auth0 domain (e.g., `your-domain.auth0.com`)
- `NEXT_PUBLIC_AUTH0_CLIENT_ID` - Auth0 client ID
- `NEXT_PUBLIC_AUTH0_AUDIENCE` - Auth0 audience URL
- `NEXT_PUBLIC_ENABLED_PROTOCOLS` - Comma-separated list of enabled protocols
- `NEXT_PUBLIC_SOLANA_RPC_URL` - Solana RPC endpoint
- `NEXT_PUBLIC_PRIVY_APP_ID` - Privy app ID (format: `clxxxxxxxxxxxxx`)
- `NEXT_PUBLIC_DEV_ENV` - Optional dev environment flag
- `NEXT_PUBLIC_QA_TESTING` - Optional QA testing flag
- `NEXT_PUBLIC_DISABLED_PAGE` - Optional disabled page flag

### Landing Page (Port 3001) - Additional:
- `NEXT_PUBLIC_ALPHA_CODE` - Alpha access code
- `NEXT_PUBLIC_PRIVY_APP_ID` - Privy app ID (same as above)

### Node Environment:
- `NODE_ENV` - Set to `production` for production builds

## Ports

- **Next.js App**: Port 3000
- **Landing Page**: Port 3001

## Building for Production

```bash
# Build all applications
pnpm build

# Start production servers
pnpm --filter @shotgun/nextjs start
pnpm --filter @shotgun/landing start
```

## Development Mode

```bash
# Start both Next.js apps in development mode
pnpm dev:next

# Or start individually:
cd apps/nextjs && pnpm dev
cd apps/landing && pnpm dev
```

## Troubleshooting

### Build fails with "Invalid Privy app ID"
- Ensure `NEXT_PUBLIC_PRIVY_APP_ID` is set to a valid Privy app ID (starts with `cl`)

### Build fails with missing environment variables
- Check that all required variables in `.env` are set
- Ensure URLs are valid (start with `http://` or `https://`)

### Port already in use
- Change the port in the respective `package.json` files or stop the process using the port

## Notes

- The `.env` file should be in the root directory (`shotgun/.env`)
- Environment variables are loaded using `dotenv-cli` via the `with-env` script
- Both apps share the same `.env` file from the root directory

