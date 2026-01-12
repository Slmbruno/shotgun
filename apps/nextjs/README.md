![alt text](https://i.imgur.com/jVdp3yy.png)

<div id="top"></div>

## Running Traders Frontend

This is a [Next.js](https://nextjs.org/) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

Run **Traders Frontend** with the following steps:

1. Clone the repo.

```bash
git clone <your-repository-url>
```

2. Create a `.env.local` file in the root directory using `.env.template` as a guide

3. Install `pnpm` globally.

```bash
npm install -g pnpm
```

4. Install the dependencies and run the app in development mode.

```bash
pnpm i
pnpm dev
```

5. Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Environment Variables

- `NEXT_PUBLIC_API_URL` - URL for Traders api
- `NEXT_PUBLIC_PULSAR_API_PATH` - (Optional) URL for Pulsar api
- `NEXT_PUBLIC_PULSAR_BASE_URL` - (Optional) Pulsar API base URL
- `NEXT_PUBLIC_PULSAR_API_URL` - (Optional) Pulsar API URL
- `NEXT_PUBLIC_CURRENCY_API_URL` - (Optional) Custom currency API URL (defaults to Pulsar API if not set)
- `NEXT_PUBLIC_ENABLED_PROTOCOLS` - Enabled Protocols list
- `NEXT_PUBLIC_DISABLED_PAGE` - Disabled pages list
