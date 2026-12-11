# SafeAid

SafeAid is a campus first-aid information and education app. It can send a text description and optional image to Gemini for general guidance and translate guidance into Hindi, Bengali, or Tamil. Sample scenarios are labeled in the app. In an emergency, call local emergency services immediately. In India, call **112**.

SafeAid has no qualified clinical validation. See [scope and limitations](public/about.html), [privacy](public/privacy.html), and the [release and operations guide](docs/operations.md).

## Develop

Use Node.js 24 and the existing checkout.

```sh
npm ci
npm run dev
```

Vite serves the UI on port 5173 and mounts the same handler modules used in Vercel. `GET /api/health` checks handler availability. No credentials are needed for labeled scenarios or local text-triggered emergency escalation.

For live AI, copy `.env.example` to `.env` or set the server variables in your shell. Set `GEMINI_API_KEY` and `GEMINI_MODEL` only on the server. Never use the `VITE_` prefix for secrets. Choose the model after checking the [Gemini model catalog](https://ai.google.dev/gemini-api/docs/models) and verifying text, image, and structured output with your project's credentials.

## Verify

```sh
npm run lint
npm test
npm run build
npm run audit
npm audit --audit-level=low
npx playwright install chromium firefox webkit
npm run test:browser
```

To use an installed compatible Chromium, set `SYSTEM_CHROMIUM` to its executable. The browser suite starts the built output on port 4173 and tests the application's CSP, routes, and key workflows. Unit tests use synthetic fixtures and mock outbound Gemini requests. They can verify the application contract but cannot establish Gemini availability, translation accuracy, or medical safety.

The canonical release target is [getsafeaid.vercel.app](https://getsafeaid.vercel.app).
