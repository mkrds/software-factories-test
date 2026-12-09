# Which notification vendors fit Cadence?

Research for [#2](https://github.com/mkrds/software-factories-test/issues/2), a child of the map [#1 "Wayfinder: In-app notifications"](https://github.com/mkrds/software-factories-test/issues/1). Gathered 2026-12-09 from vendor docs, pricing pages and the published npm packages. This file **does not pick a vendor**. That choice belongs to [#5](https://github.com/mkrds/software-factories-test/issues/5).

Constraints from the map: in-app only, delivered **live** while the page is open, a free tier, EU data residency as a nice-to-have, and an offline fallback for tests and local dev.

Cadence context: React 19 and React Router 8 in framework mode (SSR) on a Node server. The current person's integer id is stored in a cookie session (`getCurrentUserId` in `app/lib/session.ts`), and the DevUI panel switches between people.

Legend: **Unverified** means no primary source was found. "(source)" means the claim was read from the published npm package's code, not from docs.

## Shortlist

| | Knock | Novu | Courier | SuprSend | MagicBell |
|---|---|---|---|---|---|
| Free tier | 10k messages/mo ([pricing][kn-price]) | 10k workflow runs/mo, **max 5 workflows**, 3 seats ([pricing][nv-price]) | 10k sends/mo ([billing][co-bill]) | 10k notifications/mo, SuprSend branding on the inbox ([pricing][ss-price]) | **1k deliveries/mo** ([pricing][mb-price]) |
| EU residency | **Yes, on every plan** (Frankfurt) ([docs][kn-eu]) | **Yes, on Free** ([pricing][nv-price]) | Paid plans only (Ireland) ([docs][co-eu]) | "Supported", but custom region is listed as Enterprise ([pricing][ss-price], [security][ss-sec]). Plan unverified | Not documented. Unverified |
| Prebuilt React UI | Yes | Yes (`<Inbox />`) | Yes | Yes | Yes |
| Headless hooks | Yes | Yes | Yes (custom UI on SDK) | Yes (`@suprsend/react-core`) | Not in the current `@magicbell/react` docs |
| Live delivery | WebSocket | WebSocket | WebSocket | Realtime socket | WebSocket (source) |
| Browser auth | RS256 JWT, signed locally | HMAC-SHA256 of the subscriber id | JWT minted by a **Courier API call** | ES256 JWT, signed locally | HS256 JWT, signed locally |
| Recipient sync | Inline on trigger or client-side | Just-in-time on trigger or Inbox mount | Created on sign-in, send by `user_id` | Inline on trigger | Upsert. Inline creation only partly confirmed |
| React 19 peer | `^17‖^18‖^19` | `^18‖^19` | `>=18` | `>=16.8` | None declared |
| Node server SDK | `@knocklabs/node` 1.43.0 | `@novu/api` 3.21.0 | `@trycourier/courier` 10.5.2 | `@suprsend/node-sdk` 1.15.1 | `magicbell-js` 2.0.1 |

Package versions are the npm `latest` tags on 2026-12-09.

## Facts later decisions depend on

1. **No vendor offers an offline or local mode for in-app delivery.** Every vendor's "test" option is still a hosted environment:
   - Knock: development environment ([environments][kn-env]). Its sandbox mode excludes in-app channels ([integrations][kn-sandbox]).
   - Courier: Test environment ([environments][co-env]).
   - SuprSend: Sandbox workspace and Test Mode ([workspaces][ss-ws]).
   - Novu: development environment ([production prep][nv-prod]). The self-hostable Community Edition ([pricing][nv-price]) is still a running service.

   So the map's mirror-the-mailer seam needs a **Cadence-owned fake transport** for triggers, plus a local stand-in for the browser feed.
2. **How the server authorizes the browser** decides how much the session/DevUI integration costs:
   - Knock, SuprSend and MagicBell sign a JWT locally with a key, so there is no network call per page load.
   - Novu needs only an HMAC of the subscriber id, the simplest option.
   - Courier needs a network call to `POST /auth/issue-token` to mint each token ([auth][co-auth]). That call would have to be stubbed offline.

   In every case the token or hash is derived from the server-side session id. The DevUI person switch therefore has to re-issue it.
3. **Recipients can be created lazily for Knock, Novu, Courier and SuprSend.** No separate "sync all people" job is needed for v1:
   - Knock: inline identify on trigger ([docs][kn-identify]).
   - Novu: just-in-time on trigger ([docs][nv-subs]).
   - Courier: "signing in registers the user" ([auth][co-auth]).
   - SuprSend: inline recipient objects in `POST /trigger/` ([API][ss-trigger]).

   Cadence ids are integers, and every vendor expects a string id.
4. **SSR.** None of the vendors document React Router framework mode. What each one does on the server:
   - Courier: its docs say importing on the server is safe and that element registration is guarded on `typeof window` ([Next.js guide][co-next]).
   - Novu: the `<Inbox />` UI is created inside a layout effect, so it mounts only in the browser (source: `@novu/react` `NovuUI.js`).
   - Knock: ships a `"use client"` bundle. Next is an optional peer dependency.
   - MagicBell: marks its components `"use client"` and starts its socket closed when there is no `window` (source).
   - SuprSend: no SSR notes and no `window` guards found. **Unverified.**

   React Router ignores `"use client"`, so each vendor still needs a quick render check in a prototype.
5. **Free-tier counting differs.**
   - Knock counts one message per recipient per channel ([pricing][kn-price]).
   - Novu counts one run per workflow per subscriber, but **caps Free at 5 workflows** ([pricing][nv-price]). A catalogue of more than 5 event types would not fit.
   - Courier counts one send per template per recipient, Test environment included ([billing][co-bill]).
   - SuprSend counts each channel delivery ([pricing][ss-price]).
   - MagicBell counts each delivery per channel and allows only 1k a month ([pricing][mb-price]).
6. **EU on a free tier is only documented for Knock and Novu.**

## Per vendor

### Knock

- **Feed UI.** The `@knocklabs/react` package has prebuilt `NotificationFeedPopover`, `NotificationFeed` and `NotificationIconButton` components. Its headless hooks are `useKnockClient`, `useNotifications` and `useNotificationStore` ([React overview][kn-react], [headless][kn-headless]).
- **State.** Knock tracks seen, read and archived separately, with `unseen_count` and `unread_count`. Headless UIs must call `markAsSeen` themselves ([headless][kn-headless], [API overview][kn-api]).
- **Live delivery.** A managed WebSocket sends `new-message` events, which carry badge metadata only and "might be throttled". The SDK manages reconnects. There are options to drop the socket on hidden tabs and to sync across tabs with BroadcastChannel ([API overview][kn-api], [socket behavior][kn-socket]). The Content Security Policy must allow `*.knock.app` ([security][kn-sec]).
- **Auth.**
  - With only the public key, any request "can act as" any user.
  - Enhanced security mode requires an RS256 JWT with `sub` set to the user id, signed with the private signing key. The Node helper is `signUserToken` from `@knocklabs/node/lib/tokenSigner` (default expiry 3600 s).
  - `onUserTokenExpiring` handles refresh ([security][kn-sec]).
- **Recipients.** Inline identification works on workflow triggers, and also client-side when `KnockProvider` mounts with public-key use only ([identifying recipients][kn-identify]).
- **EU.** A Frankfurt (eu-central-1) region is available on every plan. It has its own hosts (`api.eu.knock.app`, which also serves WebSockets), and its accounts can't change region. A little data stays in the US: billing (hashed recipient ids) and sign-in for the CLI and MCP server ([data residency][kn-eu]).
- **Free tier.** 10k messages a month with unlimited workflows and environments. There is no hard cap: Knock contacts you about billing instead ([pricing][kn-price]).
- **Testing.** Separate API keys per environment and a workflow test runner. Sandbox mode does **not** apply to in-app channels ([environments][kn-env], [testing][kn-test], [integrations][kn-sandbox]).
- **Later.** Preferences and email are available. Per-tenant preferences and i18n are not on Free ([pricing][kn-price]).

### Novu

- **Feed UI.** The `@novu/react` package has the prebuilt `<Inbox />` and headless hooks `useNotifications`, `useCounts` and `useNovu` for read, unread and archive ([headless][nv-headless]). The React quickstart wires `routerPush` to React Router's `navigate` ([quickstart][nv-react]).
- **Live delivery.** WebSocket. The EU socket host is `wss://eu.socket.novu.co` ([production prep][nv-prod]). The hooks update in real time ([headless][nv-headless]).
- **Auth.** `applicationIdentifier` is public. With HMAC enabled, the server computes `subscriberHash = HMAC-SHA256(secretKey, subscriberId)` as hex. Without it, "a malicious actor could … guess another subscriber's `subscriberId`" ([production prep][nv-prod]).
- **Recipients.** Just-in-time creation on trigger. The Inbox also creates an unknown `subscriberId` automatically ([subscribers][nv-subs], [quickstart][nv-react]).
- **Server.** Use `@novu/api`. `@novu/node` has been deprecated since 2025-03-20 (npm deprecation notice).
- **EU.** The US and EU regions are both included on Free (`https://eu.api.novu.co`) ([pricing][nv-price], [production prep][nv-prod]).
- **Free tier.** 10k runs a month, 5 workflows, 2 environments, 3 team members, 30-day inbox retention, Novu branding, community support and a 99% SLA ([pricing][nv-price]).
- **Testing.** Separate development and production environments ([production prep][nv-prod]). The open-source Community Edition can be self-hosted ([pricing][nv-price]).
- **Later.** The Inbox includes a Preferences view, and email is included ([pricing][nv-price]).

### Courier

- **Feed UI.** The `@trycourier/courier-react` package has `CourierInbox` and `CourierInboxPopupMenu`, custom component slots, or a fully custom UI on the SDK ([inbox][co-inbox], [add an inbox][co-add]).
- **Live delivery.** Real-time over `wss://realtime.courier.io` (EU: `wss://realtime.eu.courier.io`). Read and archive state syncs across devices ([inbox][co-inbox], [data residency][co-eu]).
- **Auth.** The backend calls `POST /auth/issue-token` with the API key and scope `user_id:<id> inbox:read:messages inbox:write:events`. The browser then calls `signIn({ userId, jwt })`. The user id must come from the server session ([auth][co-auth]).
- **SSR.** Per the docs, the inbox is a custom element, and "Importing the package on the server is safe". `ssr: false` is not needed ([Next.js guide][co-next]).
- **Recipients.** "Nothing has to exist in Courier first, since signing in registers the user" ([auth][co-auth]).
- **EU.** Ireland, on **paid plans only** (Business and Enterprise) ([data residency][co-eu]).
- **Free tier.** 10k sends a month. Inbox has no separate fee. Test-environment sends count toward the limit ([billing][co-bill]).
- **Testing.** Production, Test and custom environments with separate keys. There is no separate test mode ([environments][co-env]).
- **Later.** A hosted or embedded preference centre, and email ([llms index][co-llms]).

### SuprSend

- **Feed UI.** The `@suprsend/react` package has drop-in components. `@suprsend/react-core` provides headless hooks and providers such as `SuprSendFeedProvider` and `useFeedClient`. The older `@suprsend/react-inbox` package is end-of-support ([React overview][ss-react], [headless][ss-headless]).
- **Live delivery.** A realtime socket (`host.socketHost`) that closes after the tab has been hidden for 1 minute, configurable. The drop-in Inbox shows a connection-status dot ([headless][ss-headless], [drop-in][ss-dropin]).
- **Auth.** The public key is "insecure" alone. Enhanced security mode requires an ES256 JWT `{entity_type:"subscriber", entity_id, exp, iat}` signed with a dashboard signing key. Pass a `refreshUserToken` callback ([client auth][ss-auth]).
- **Recipients.** Inline recipient objects in `POST /trigger/` ([API][ss-trigger]).
- **EU.** The docs say "We support EU-data residency options" ([security][ss-sec]). The Enterprise page offers "US or EU data residency" for hosted plans. The pricing page lists custom regions as Enterprise-only ([pricing][ss-price]). **Whether EU is available on Free is unverified.**
- **Free tier.** 10k notifications a month with in-app included, but branded. **User preferences are not on Free** ([pricing][ss-price]).
- **Testing.** Sandbox, Staging and Production workspaces, plus a Test Mode that redirects to internal testers ([workspaces][ss-ws]).
- **SSR.** Not documented. No `window` guards found in the `@suprsend/react` dist. **Unverified.**

### MagicBell

- **Feed UI.** The `@magicbell/react` package has `Inbox`, `FloatingInbox`, `InlineNotification`, `ToastContainer`, `UserPreferences` and more. Its docs do not mention headless hooks ([React][mb-react]). A separate `@magicbell/react-headless` (5.5.1) exists on npm. Whether it is current is unverified.
- **Live delivery.** WebSocket to `wss://ws.magicbell.com` through `reconnecting-websocket` (source: `src/internal/stores/realtime-store.ts`). Not described in the docs.
- **Auth.** A User JWT, signed by the backend with the project Secret Key using HS256. Claims: `user_email` and/or `user_external_id`, plus `api_key` ([user JWT][mb-ujwt]). Server APIs use a dashboard-issued Project JWT ([project JWT][mb-pjwt]).
- **Recipients.** Identified by external id or email. Upserts create users. The docs don't explicitly say a notification to an unknown recipient creates that user ([user][mb-user]).
- **EU.** Nothing found in the docs or trust pages ([security][mb-sec]). **Unverified.**
- **Free tier.** 1k deliveries a month, 1 project ([pricing][mb-price]).
- **Testing.** No dev or test mode found. **Unverified.**

## Strongest against the criteria (not a decision)

- **Knock and Novu** are the only vendors that meet every hard constraint *and* the EU nice-to-have on a free tier. Both also have prebuilt components, headless hooks, a WebSocket feed and server-side authorization without a network call.
  - Novu's 5-workflow cap on Free is the main risk.
  - Knock's main gap is that sandbox mode doesn't cover in-app channels.
- **Courier** is technically strong and has the clearest SSR story, but EU requires a paid plan and token minting is a network call.
- **SuprSend** fits functionally. EU on Free is unclear and its inbox is branded on Free.
- **MagicBell** is the weakest fit: 1k a month, no documented EU region, and thin headless and real-time docs.

## Repo note

The map refers to `app/lib/mailer.server.ts` as the seam to mirror. **That file does not exist on `main` (b741ddd)**, and nothing in the repo mentions Postmark. The fallback design ticket will have to define the seam's pattern itself.

[kn-price]: https://knock.app/pricing
[kn-eu]: https://docs.knock.app/manage-your-account/data-residency
[kn-react]: https://docs.knock.app/in-app-ui/react/overview
[kn-headless]: https://docs.knock.app/in-app-ui/react/headless/feed
[kn-api]: https://docs.knock.app/in-app-ui/api-overview
[kn-socket]: https://docs.knock.app/in-app-ui/feeds/socket-behavior
[kn-sec]: https://docs.knock.app/in-app-ui/security-and-authentication
[kn-identify]: https://docs.knock.app/managing-recipients/identifying-recipients
[kn-env]: https://docs.knock.app/concepts/environments
[kn-test]: https://docs.knock.app/send-notifications/testing-workflows
[kn-sandbox]: https://docs.knock.app/integrations/overview
[nv-price]: https://novu.co/pricing
[nv-prod]: https://docs.novu.co/platform/inbox/prepare-for-production
[nv-headless]: https://docs.novu.co/platform/inbox/headless-mode
[nv-subs]: https://docs.novu.co/platform/concepts/subscribers
[nv-react]: https://docs.novu.co/platform/quickstart/react
[co-bill]: https://www.courier.com/docs/workspaces/billing
[co-eu]: https://www.courier.com/docs/security/data-residency
[co-inbox]: https://www.courier.com/docs/in-app/inbox
[co-add]: https://www.courier.com/docs/in-app/add-an-inbox
[co-auth]: https://www.courier.com/docs/in-app/authenticate-users
[co-next]: https://www.courier.com/docs/guides/add-an-inbox-to-nextjs
[co-env]: https://www.courier.com/docs/workspaces/environments
[co-llms]: https://www.courier.com/docs/llms.txt
[ss-price]: https://www.suprsend.com/pricing
[ss-sec]: https://docs.suprsend.com/docs/security
[ss-react]: https://docs.suprsend.com/docs/react-inbox-integration
[ss-headless]: https://docs.suprsend.com/docs/react-sdk-headless-feed
[ss-dropin]: https://docs.suprsend.com/docs/react-in-app-feed
[ss-auth]: https://docs.suprsend.com/docs/client-authentication
[ss-trigger]: https://docs.suprsend.com/reference/trigger-workflow-api
[ss-ws]: https://docs.suprsend.com/docs/workspaces
[mb-price]: https://www.magicbell.com/pricing
[mb-react]: https://www.magicbell.com/docs/libraries/magicbell-react
[mb-ujwt]: https://www.magicbell.com/docs/api/authentication/user
[mb-pjwt]: https://www.magicbell.com/docs/api/authentication/project
[mb-user]: https://www.magicbell.com/docs/primitive/user
[mb-sec]: https://www.magicbell.com/security
