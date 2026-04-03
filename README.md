# Trading Backend

NestJS backend with real-time Binance price streaming via Socket.IO.

## Stack

- **NestJS** — framework
- **MongoDB + Mongoose** — database
- **Socket.IO** — real-time price updates
- **Binance WebSocket Streams** — live market data
- **JWT (HttpOnly cookies)** — authentication
- **Swagger** — API docs

## Quick Start

### Docker (recommended)

```bash
cp .env.example .env
docker-compose up --build
```

### Local

```bash
cp .env.example .env
# Set MONGODB_URI=mongodb://localhost:27017/trading in .env
npm install
npm run build
npm run start
```

> Default admin is created automatically on first launch:
> `admin@admin.com` / `admin123` (configurable via `.env`)

**Swagger UI:** http://localhost:3000/docs

---

## Environment Variables

```env
PORT=3000
MONGODB_URI=mongodb://mongodb:27017/trading

JWT_ACCESS_SECRET=your_secret
JWT_REFRESH_SECRET=your_refresh_secret
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d

ADMIN_EMAIL=admin@admin.com
ADMIN_PASSWORD=admin123
```

---

## API

### Auth

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/login` | Login, sets JWT cookies |
| PUT | `/auth/logout` | Logout, clears cookies |
| PUT | `/auth/refresh` | Refresh access token |

### Admin `[role: admin]`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/admin/create` | Create client account |
| PUT | `/admin/disable-socket` | Drop client's socket connection |
| DELETE | `/admin/remove` | Delete client account |
| POST | `/admin/clients` | List all clients |

### Symbols `[role: admin]`

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/symbols` | Create symbol |
| POST | `/symbols/all` | List with pagination `{ page, count }` |
| GET | `/symbols/:id` | Get symbol by id |
| PATCH | `/symbols/:id` | Update symbol |
| DELETE | `/symbols/:id` | Delete symbol |

### Client `[role: client]`

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/client/me` | Current user profile |
| GET | `/client/symbols` | Available (public) symbols with live prices |

---

## WebSocket (Socket.IO)

Connect with the `accessToken` cookie (set after login).

```js
const socket = io('http://localhost:3000', {
  withCredentials: true, // sends cookies automatically
});

// Subscribe to symbols (use providerSymbol, e.g. BTCUSDT)
socket.emit('subscribe', { symbols: ['BTCUSDT', 'ETHUSDT'] });

// Receive live price updates
socket.on('price-update', ({ symbol, price }) => {
  console.log(`${symbol}: $${price}`);
});

// Unsubscribe
socket.emit('unsubscribe', { symbols: ['ETHUSDT'] });
```

> Only users with role `client` can connect. Admin connections are rejected.

---

## Symbol Entity

```ts
{
  name: string          // Display name, e.g. "Bitcoin"
  public: boolean       // Visible to clients
  price: number         // Last price from Binance (auto-updated)
  providerSymbol: string // Binance symbol, e.g. "BTCUSDT"
}
```

When a symbol is created, the server automatically subscribes to its Binance WebSocket stream. Prices update in real time and are broadcast to all subscribed clients.

---

## Project Structure

```
src/
├── common/
│   ├── decorators/     # @Roles(), @CurrentUser()
│   ├── guards/         # JwtAuthGuard, RolesGuard
│   ├── interceptors/   # TransformInterceptor
│   └── filters/        # HttpExceptionFilter
├── modules/
│   ├── auth/           # JWT auth, cookies, strategies
│   ├── users/          # User schema & service
│   ├── admin/          # Admin-only operations
│   ├── symbol/         # Symbol CRUD
│   ├── client/         # Client endpoints
│   ├── gateway/        # Socket.IO gateway
│   └── binance/        # Binance WebSocket streams
└── seeds/              # Auto-seed default admin
```
