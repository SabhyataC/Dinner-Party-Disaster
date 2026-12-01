## Devvit React Starter

A starter to build web applications on Reddit's developer platform

- [Devvit](https://developers.reddit.com/): A way to build and deploy immersive games on Reddit
- [Vite](https://vite.dev/): For compiling the webView
- [React](https://react.dev/): For UI
- [Hono](https://hono.dev/): For backend logic
- [Tailwind](https://tailwindcss.com/): For styles
- [TypeScript](https://www.typescriptlang.org/): For type safety

## Getting Started

> Make sure you have Node 22 downloaded on your machine before running!

1. Run `npm create devvit@latest --template=react`
2. Go through the installation wizard. You will need to create a Reddit account and connect it to Reddit developers
3. Copy the command on the success page into your terminal

## Commands

- `npm run dev`: Starts a development server where you can develop your application live on Reddit.
- `npm run build`: Builds your client and server projects
- `npm run deploy`: Uploads a new version of your app
- `npm run launch`: Publishes your app for review
- `npm run login`: Logs your CLI into Reddit
- `npm run type-check`: Type checks, lints, and prettifies your app

## Reddit platform limits (Devvit Web)

Unsupported or restricted inside the Reddit post, so plan around them:

- Audio autoplay: sound only after a user tap, and needs a mute toggle
- Clipboard: copying to the clipboard may be blocked
- File downloads: not available (the share card cannot be saved as a download)
- Redis is server-only: the client must always call `/api/*` endpoints

Verify each one on the playtest before relying on it.

## Art assets

- Guest faces: original layered SVG (`src/client/components/Face.tsx`), made for this project. No external license.
- Expressions: neutral, happy, angry, confused, surprised, embarrassed.
- Props still to draw (as simple SVG): soup bowl, bread roll, glass, plates.
- Any third-party asset added later must be listed here with its source and license.