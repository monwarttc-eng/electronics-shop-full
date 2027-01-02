# Electronics Shop

1. Node.js 22+ and a MongoDB Atlas cluster.
2. Copy `.env.example` to `.env.local` and fill it in.
3. `npm install`, `npm run create-admin`, `npm run dev`
4. Open http://localhost:3000

The screens are in `private/shop.html`; data is saved to MongoDB through `/api/state`.
To bring in data from the old HTML file: Backup > Download backup there, then Restore here.

Limits: calculations run in the browser, all users have full access, all data is one document
(16 MB maximum), and login attempts are not limited. Use for testing, not real accounts.
Exception: clicking the Inventory tab opens a popup asking for separate inventory
credentials (`INVENTORY_USER` / `INVENTORY_PASSWORD` in `.env.local`); only those unlock
the tab (UI-level restriction only — the data is still in the shared document).
