# @wow-two-beta/fe-sample

The Sample domain's UI, in two modes:

- **Embed** — `GreetingWidget` greets through the Sample contract. It calls the consumer's own backend (Form 1, the
  default same-origin client) or the running Sample service (Forms 2 and 3, `createGreetingsClient({ baseUrl })`).
- **Forward** — `forwardToHostedGreeting` sends the user to the service's hosted greeting page, which links back to
  `returnUrl` when done.

```bash
pnpm add @wow-two-beta/fe-sample @wow-two-beta/fe vue
```

```ts
import { GreetingWidget, createGreetingsClient, forwardToHostedGreeting } from '@wow-two-beta/fe-sample/kit';
import { GreetingRouteConstants, type GreetingModel } from '@wow-two-beta/fe-sample/contracts';
```

The widget is styled with Tailwind utilities on the fe sdk theme; add the package to the consumer's Tailwind sources:

```css
@source '../../node_modules/@wow-two-beta/fe-sample/dist';
```

| Export | Holds |
|---|---|
| `./contracts` | `GreetingModel`, `GreetingConstants`, `GreetingRouteConstants` — the TypeScript mirror of the be contract |
| `./kit` | `GreetingWidget`, `createGreetingsClient`, `hostedGreetingUrl`, `forwardToHostedGreeting` |
