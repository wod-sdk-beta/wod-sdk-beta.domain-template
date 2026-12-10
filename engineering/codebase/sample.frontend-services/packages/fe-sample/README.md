# @wod-beta/fe-sample

The Sample domain's UI, in two modes, plus the management screens a console composes:

- **Embed** — `GreetingWidget` greets through the Sample contract. It calls the consumer's own backend (Form 1, the
  default same-origin client) or the running Sample service (Forms 2 and 3, `createGreetingsClient({ baseUrl })`).
- **Forward** — `forwardToHostedGreeting` sends the user to the service's hosted greeting page, which links back to
  `returnUrl` when done.
- **Admin** — `GreetingsStatusPanel` probes the contract through the same client and shows whether it answers. The
  service's own console composes it; a central console or a product's admin page imports the same export.

```bash
pnpm add @wod-beta/fe-sample @wod-beta/fe vue
```

```ts
import { GreetingWidget, createGreetingsClient, forwardToHostedGreeting } from '@wod-beta/fe-sample/kit';
import { GreetingRouteConstants, type GreetingModel } from '@wod-beta/fe-sample/contracts';
import { GreetingsStatusPanel } from '@wod-beta/fe-sample/admin';
```

The widget and the panels are styled with Tailwind utilities on the fe sdk theme; add the package to the consumer's Tailwind sources:

```css
@source '../../node_modules/@wod-beta/fe-sample/dist';
```

| Export | Holds |
|---|---|
| `./contracts` | `GreetingModel`, `GreetingConstants`, `GreetingRouteConstants` — the TypeScript mirror of the be contract |
| `./kit` | `GreetingWidget`, `createGreetingsClient`, `hostedGreetingUrl`, `forwardToHostedGreeting` |
| `./admin` | `GreetingsStatusPanel` — the management screens; each takes an optional `client`, like the widget |
