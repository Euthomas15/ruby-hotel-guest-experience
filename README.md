# Ruby Hotel guest experience frontend

React frontend for the TechyJaunt cohort project. The core booking journey calls the API in `backend`; pre-arrival, room access, recommendations, and staff screens still contain demo behavior.

## Run locally

Open two terminals from the repository root. Start the backend in one terminal using `backend/README.md`. In the other, run:

```bash
cd frontend
npm install
npm run dev
```

Open the local address printed by Vite (usually `http://localhost:5173`). To create a production build, run `npm run build`.

## Project structure

```
frontend/src
├── api/          HTTP client with request/response interceptors, token stores, one module per backend resource
├── context/      UiProvider (navigation, notices, busy state) and BookingProvider (booking domain state and actions)
├── components/   Shared layout and UI building blocks
├── pages/        Route screens grouped by feature
├── lib/          Routes, formatting, dates, API-to-view mappers
└── styles.css    Design tokens (spacing, type, color) and component styles
```

- `api/http.js` configures the interceptors: JSON bodies, `Authorization: Bearer` for guest or staff requests (`auth: 'guest' | 'staff'`), unwrapping the `{ success, data, message }` envelope, and clearing a stored token on 401.
- Pages read state through `useBooking()` and `useUi()`, so nothing is passed down as props.
- Each room has its own URL, `/rooms/:roomId`. `vercel.json` rewrites deep links to `index.html`.
- Run `npm test` in `frontend` to check the interceptor pipeline.

## Demo notes

- The API address comes from `VITE_API_BASE_URL` in `frontend/.env` (currently the Render deployment). The app refuses to start without it.
- Before production deployment, set `VITE_API_BASE_URL` to the deployed backend API URL. The backend team must allow the Vercel site in CORS and set `PAYSTACK_CALLBACK_URL` to the frontend `/payment/callback` address.
- Paystack is hosted by Paystack. Only the backend's transaction verification response may mark a booking paid.
- Pre-arrival, room-access, recommendations, and staff views remain prototypes until their APIs and authentication are agreed.
- Room and hero photos and the Imprima and Inter fonts load from external URLs.
- The staff screen and access code are prototypes. Real staff authentication, identity review, and door access are outside this frontend demo.
