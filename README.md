# DesiFuel — Open-Source Indian Calorie & Macro Tracker (Web App, No Backend)

[![License: MIT](https://img.shields.io/badge/License-MIT-FBBF24.svg)](LICENSE)
[![Built with Vite](https://img.shields.io/badge/Vite-Vanilla%20JavaScript-38BDF8.svg)](https://vite.dev)
[![ApiClay Web SDK](https://img.shields.io/badge/ApiClay-%40apiclay%2Fweb-6366F1.svg)](https://www.npmjs.com/package/@apiclay/web)
[![MCP Ready](https://img.shields.io/badge/ApiClay%20MCP-ChatGPT%20%7C%20Claude%20%7C%20Cursor-4ADE80.svg)](https://apiclay.com/solutions/mcp-server)
[![Zero Backend](https://img.shields.io/badge/Backend-Zero%20Server%20Required-10B981.svg)](https://apiclay.com/solutions/client-apps)
[![YouTube Demo](https://img.shields.io/badge/YouTube-Build%20Walkthrough-EF4444.svg?logo=youtube&logoColor=white)](https://www.youtube.com/watch?v=oxi3MiE3cyI)

Build and launch your own **open-source calorie and macro tracker for Indian food**: cooked dishes, raw ingredients and packaged foods, with a daily calorie ring, macro bars, a food diary and dark and light themes. It is a plain **Vite + JavaScript** web app powered by **[ApiClay](https://apiclay.com)** nutrition APIs and the official **[`@apiclay/web`](https://www.npmjs.com/package/@apiclay/web)** SDK.

There is **no backend server and no secret API key** anywhere in this project. The app carries only a public **ApiClay Client App ID** (`app_...`), which you set in a local `.env` file.

> **This app was written by ChatGPT from one prompt.** ChatGPT was connected to the ApiClay MCP server, found the nutrition APIs, tested each route, created the Client App and wrote this code. The only change made for open-sourcing is that the App ID moved from the source code into `.env`.

---

## Watch How It Was Built

| ApiClay Client Apps Tutorial: the full flow on real screens (2:57) |
| :---: |
| [![Build an App With ChatGPT: No Backend, No API Key (ApiClay Client Apps Tutorial)](https://i.ytimg.com/vi/oxi3MiE3cyI/maxresdefault.jpg)](https://www.youtube.com/watch?v=oxi3MiE3cyI) |
| [**▶ Watch the Build Walkthrough**](https://www.youtube.com/watch?v=oxi3MiE3cyI)<br><sub>Connect ApiClay MCP to ChatGPT → send one prompt → ChatGPT creates the Client App and writes this app → run it.</sub> |

---

## App Screenshots (Live ApiClay Data)

| Dashboard — Calorie Ring & Macro Bars (Dark) | Food Search — Real Nutrition Data |
| :---: | :---: |
| ![DesiFuel dashboard in dark mode](docs/screenshots/01_dashboard_dark.png) | ![DesiFuel food search](docs/screenshots/02_food_search.png) |

| Log a Food — Meal, Quantity & Serving | Dashboard — Light Mode |
| :---: | :---: |
| ![DesiFuel log food dialog](docs/screenshots/03_log_food.png) | ![DesiFuel dashboard in light mode](docs/screenshots/04_dashboard_light.png) |

---

## Key Features

- **Daily calorie ring**: eaten today, remaining, and percentage of your goal. The goal is editable.
- **Macro bars**: protein, carbs and fat against daily targets.
- **Food search across three sources**: cooked Indian dishes, raw Indian ingredients, and packaged foods sold in India.
- **Log a food**: pick the meal (breakfast, lunch, snacks, dinner), the quantity and the serving.
- **Food diary** for today, stored only in your browser.
- **Dark and light themes**, one click to switch.
- **Responsive layout** for phone, tablet and desktop.

### ApiClay routes used

| Purpose | ApiClay call | Method |
| :--- | :--- | :--- |
| Cooked Indian dishes, per serving and per 100 g | `indiandishnutritionsearch/search` | POST |
| Raw Indian food composition | `indianrawfoodnutritionsearch/search` | POST |
| Indian packaged food labels and macros | `indianpackagedfoodsearch/search` | POST |
| Household serving measures | `foodportionssearch/search` | POST |

Every search uses the same SDK call:

```js
const data = await ApiClay.call('indiandishnutritionsearch/search', { q: 'paneer' }, { method: 'POST' });
```

---

## 1. Create an ApiClay Account

1. Sign up free at [apiclay.com](https://apiclay.com/).
2. That is all you need for ChatGPT (it signs in with OAuth, so there is no key to copy).
3. For Claude Code, Cursor or Antigravity, open **Dashboard → API Keys** (`https://apiclay.com/dashboard/keys`), click **Create API Key**, and copy the key once.

> **Security rule:** an ApiClay **API key** (`apiclay_...`) belongs only in your AI tool's settings. **Never** put it in app code or commit it to GitHub. This app uses only a public **Client App ID** (`app_...`).

---

## 2. Connect ApiClay Hosted MCP (`https://api.apiclay.com/v1/mcp`)

Connecting the MCP server lets your AI tool search APIs, read their routes, run test calls, and create your Client App for you.

### ChatGPT (no API key — OAuth)
1. Open ChatGPT **Settings → Developer Mode** (turn ON).
2. Go to **Plugins → `+` → Add custom MCP server**.
3. Enter the URL `https://api.apiclay.com/v1/mcp`.
4. Choose **OAuth**, sign in to ApiClay, and click **Allow**.

### Claude Code (one command)
```bash
claude mcp add --transport http apiclay https://api.apiclay.com/v1/mcp \
  --header "Authorization: Bearer YOUR_API_KEY"
```

### Cursor / Antigravity / Windsurf (`mcp_config.json`)
```json
{
  "mcpServers": {
    "apiclay": {
      "url": "https://api.apiclay.com/v1/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_API_KEY"
      }
    }
  }
}
```

---

## 3. Get Your Own Public App ID

This repository does **not** ship an App ID. Create your own Client App so the calls run on your account, with your limits.

### Option A: ask your connected AI tool
> *"Use `apiclay_client_app_create` to create a Web Client App with these routes: `indiandishnutritionsearch/search`, `indianrawfoodnutritionsearch/search`, `indianpackagedfoodsearch/search` and `foodportionssearch/search`. Give me the public `app_...` App ID."*

### Option B: use the dashboard
1. Open [apiclay.com/dashboard/client-apps](https://apiclay.com/dashboard/client-apps).
2. Under **Permission Groups**, create a group and add the four routes listed above.
3. Create a **Web** Client App with that group and copy its `app_...` App ID.

`http://localhost` works straight away. When you deploy, add your live `https://yourdomain.com` address to the Client App (ask your AI tool to run `apiclay_client_app_add`, or use **Dashboard → Client Apps**).

---

## 4. Run Locally

```bash
git clone https://github.com/apiclay/indian-calorie-tracker-app.git
cd indian-calorie-tracker-app
npm install
cp .env.example .env
# Edit .env and set VITE_APICLAY_APP_ID to your own public App ID (app_...).
# .env is ignored by git.
npm run dev
```

Open the local address that Vite prints (usually `http://localhost:5173`). If the App ID is missing, the page tells you so instead of loading.

---

## 5. Build and Deploy

```bash
npm run build
npm run preview   # optional: check the production build locally
```

Deploy the generated `dist/` folder to any static host (Vercel, Netlify, Cloudflare Pages, Firebase Hosting, GitHub Pages). On hosts that build for you, add `VITE_APICLAY_APP_ID` as an environment variable in the host's settings. Then add your live `https://` address to your Client App (see step 3).

The value of `VITE_APICLAY_APP_ID` ends up inside the built JavaScript. That is expected: a Client App ID is public by design. Your controls are in the ApiClay dashboard: which routes the app may call, call limits per device and per address, and a pause switch.

---

## 6. Build Your Own Version With AI

This is the prompt that produced the app. Change the look, the screens or the APIs and send it to ChatGPT, Claude or any AI agent connected to ApiClay MCP:

> *Build a calorie tracker web app like HealthifyMe for Indian food. Use the ApiClay MCP: search for the APIs you need, read their routes, call each one once, create a Client App, check each route as the app, and build the app with the @apiclay/web SDK. Make it beautiful: a calorie ring, macro bars and dark mode. No backend server and no API key in the app.*

---

## 7. Official ApiClay SDKs for Every Stack

- **Web (React, Next.js, Vue, plain JS)**: `npm install @apiclay/web`
- **Flutter / Dart (Android, iOS, Web)**: `flutter pub add apiclay` ([pub.dev/packages/apiclay](https://pub.dev/packages/apiclay))
- **React Native & Expo**: `npm install @apiclay/react-native`
- **Capacitor / Ionic**: `npm install @apiclay/capacitor`
- **Native iOS (SwiftPM)**: `https://github.com/apiclay/apiclay-ios`
- **Native Android (Kotlin / JitPack)**: `com.github.apiclay:apiclay-android`

More example apps: [Astrology & Kundli App (Flutter)](https://github.com/apiclay/astrology-kundli-app).

---

## 8. Project Structure

- `index.html` — app shell and fonts.
- `src/main.js` — SDK setup, search, data normalisation, meal logging, local storage.
- `src/styles.css` — dashboard layout, calorie ring, macro bars, dark and light themes.
- `.env.example` — template for your public App ID.

## Data and Privacy Notes

- Diary entries, the theme and the calorie goal are stored in your browser's `localStorage` only. The app does not send them anywhere.
- Nutrition lookups go straight from the browser to ApiClay through your Client App.
- Cooked dishes use per-serving values when available. Raw-food energy is converted from kJ to kcal (divide by 4.184). Packaged foods use the per-100 g label values.
- Nutrition values and serving sizes are estimates. This app is not medical advice.

---

## License

MIT — see [LICENSE](LICENSE).
