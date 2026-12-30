# zoheret-web

## Overview

The web app of **להזמין ניקיון / Order a Clean / Заказать уборку**: cleaning ladies offer their work, clients find them and send requests. It installs on a phone like an app (PWA). `zoheret` is the internal project name: it stays in folders, packages, the database and image names. Hebrew is the main language (right to left), with Russian and English. The motto under the logo is `tagline` in the three `src/locales` files.

> בית נקי מתחיל בחיבור נכון
> · Чистый дом начинается с правильного выбора
> · A sparkling home starts with the right match.

## Tech stack

React 19 · TypeScript · Vite · Material UI 7 (Google Material Design) · TanStack Query · React Router · i18next · Workbox service worker · Vitest · nginx

## Project structure

```
src/
  pages/        one file per screen, loaded on demand
  components/   header, cards, pickers, illustrations
  locales/      he.ts (the master), ru.ts, en.ts: a missing text is a compile error
  api.ts        every backend call
  auth.tsx      signed-in user
  theme.tsx     colours, dark and light, right-to-left
  sw.ts         offline screens and phone notifications
  push.ts       turning phone notifications on and off
art/                     original pictures: logo, client, search, profile
scripts/make-icons.mjs   makes all icons and page pictures from art/: npm run icons
```

## Screens

| Path | Who | What |
|---|---|---|
| `/` | everyone | Where the app opens. New people choose client or cleaning lady, which opens registration, or press Sign in. Signed-in people get shortcuts |
| `/search` | everyone | Filters and results; sending a request needs an account |
| `/login`, `/register` | everyone | One page. New number: client or cleaning lady, password twice, a code, then the profile page. Registered number: phone and password only. New passwords need 8 characters, or 4 in SMS test mode |
| `/forgot` | everyone | Code to the phone and a new password |
| `/profile` | signed in | All details, editable at any time; phone notifications |
| `/calendar` | cleaner | Month view, visits, days off |
| `/bookings` | signed in | Waiting, agreed, history; contacts and map after agreement |
| `/notifications` | signed in | |

## Architecture

- **The header is always visible.** It keeps one size while scrolling. On small screens the motto has its own line. Round buttons jump to the top and bottom. The footer on every page links to https://bunger.mnjlabs.com.
- **One page signs in and registers.** Once a whole number is typed, the page asks the server whether it is registered (`POST /auth/phone`). A known number needs only its password. A new one also chooses client or cleaning lady and types the password twice. Before that, `/register` shows the full form and `/login` the short one.
- **The shared password** (`nginx/gate.sh`) is asked once per device at `/enter` and remembered in a cookie. A cookie is used because the API already needs the `Authorization` header for its own sign-in.
- **Phone codes**: phones that support it suggest the code from the SMS by themselves. A new code can be requested after a minute. When the server is in SMS test mode, the code is shown on the screen.
- **Send is never greyed out in the request form.** Pressing it marks a missing date or time. If the same request is already waiting, the form says so and the button becomes Send again.
- **The address is optional until she agrees** and then a must (`components/AddressNeeded.tsx`): the booking asks for it and a reminder stays on every other page. Her phone, with buttons for WhatsApp, a call and SMS, is on the booking as soon as she agrees. A saved map location does not replace the typed address, because it knows no floor or apartment.
- **After sending, a screen says where the request went** and lists the other cleaning ladies who fit the same date, time and languages; one press sends them the same request (`components/SentDialog.tsx`). Requests go through the app (bell, Requests page, phone notification if she turned it on), not by SMS. Search results mark those who still owe an answer. If several agree, the client cancels the extra ones.
- **Below the matches, search lists everyone else in the city** with the reasons they do not match (time in red, language, or both). **Show all / Available only** hides those who are not free; it needs a date and is kept in the address bar (`show=available`). Every card shows all her cities; the chosen one is first, because the prices are for it. A request to them starts with an empty date and time, because they are not free at the one in the filters.
- **Stars** (`components/Stars.tsx`): after the first visit both sides rate each other on the booking. A reminder stays on the other pages until it is done or put off with Not now. Averages are shown in search, on bookings and in the own profile.
- **The stars filter** in search (any, 3+, 4+, 4.5+) hides everyone with a lower average or without ratings, also in the "More in" list.
- **Search filters live in the address bar**, so they survive going back, sharing and signing in.
- **New notifications** are checked every 20 seconds while the app is open; push covers the time when it is closed.
- **Google Maps** uses the free embedded map without an API key. It is shown only to a cleaning lady who agreed.
- **People sign in every time they open the app.** The token is kept in sessionStorage, so it survives a refresh but not closing the app or the tab. Phone notifications still arrive while it is closed; tapping one asks for the sign-in, then opens the request. The token is protected by a strict Content-Security-Policy in nginx.
- **Pictures** in `src/assets` and `public` are made from `art/`, so change the original and run `npm run icons`. The search, profile and bookings pictures have Hebrew words, so Russian and English get versions without them. The cleaning lady at registration is cut from the search picture.
- **Flags** beside languages are drawn in `components/Flag.tsx`, because Windows shows flag emojis as letters. English uses the British flag; Yiddish shows letters, as it belongs to no country.
- **A city missing from the list** can be added in the city field. It then has the same name in all three languages.

## API reference

The app uses the [zoheret-api](../zoheret-api/README.md) endpoints; all calls are in `src/api.ts`. For example, `api.search()` calls `GET /api/v1/cleaners?city=ashdod` and receives `[{"cleaner": {...}, "pricePerHour": 60, "transportPrice": 20, "visitTotal": 200}]`.

## Database

None. The browser keeps the token and user in sessionStorage; the language, theme and the last user's ID in localStorage.

## Environment variables

| Name | When | Default | Purpose |
|---|---|---|---|
| `VITE_API_URL` | build | empty (same address) | Only if the API has a different address; also allow it in the CSP in `nginx.conf.template` |
| `API_UPSTREAM` | container | `http://host.docker.internal:8090` | Where nginx sends `/api` |
| `SITE_PASSWORD` | container | empty | One shared password in front of the whole site, user name `demo`. Use it while SMS codes are shown on the screen. Empty = open |

## Running locally

Start zoheret-api first, then:

```powershell
npm install
npm run dev      # http://localhost:5175
npm test
npm run build    # also checks types
```

The service worker, and so phone notifications, exist in the production build only.

## Docker

`docker compose up -d --build` serves the production build at http://localhost:8091.

## AWS

Both projects run together at https://orderaclean.mnjlabs.com. The scripts and the guide are in `zoheret-api/deploy/aws`.

## Kubernetes

Set the image and host name in `k8s/web.yaml`, then `kubectl apply -f k8s/web.yaml`. HTTPS is required for notifications, location and installing. The manifests have not been run on a cluster yet.

## Troubleshooting

| Problem | Solution |
|---|---|
| The browser asks for a user name and password | The site has `SITE_PASSWORD`: user name `demo` |
| "No connection to the server" | Start zoheret-api on port 8090 |
| Old version after an update | Close and reopen the app; it updates itself |
| No notification button on iPhone | Add the app to the Home Screen first |
| "The server is not set up for phone notifications" | Set the VAPID keys in zoheret-api |
| A yellow "Test mode" box shows the code | The server has `SMS_PROVIDER=test`; see the zoheret-api README for real SMS |
| Port 5175 is busy | Stop the other program, or change it in `vite.config.ts` and the API's `CORS_ORIGINS` |
