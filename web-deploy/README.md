# Evade web deployment

Public web game: https://evade-game.telepa.workers.dev

This is a dedicated static-assets Worker named `evade-game`. It has no database, secrets, or bindings to other applications. The published `dist/` export was gameplay-tested before deployment. Web purchases and native advertising remain unavailable; no store configuration is implied by web deployment.

From the app checkout, export changes with `npx expo export --platform web`, test the resulting game, then publish with the official Cloudflare Wrangler CLI:

```sh
wrangler deploy --config web-deploy/wrangler.jsonc
```

Wrangler is also available at `/Users/liorpollak/Web/telepa/node_modules/.bin/wrangler` on this development machine. The config resolves the assets path relative to itself. It creates/updates only the `evade-game` Worker and has no application backend.
