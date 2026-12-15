# Mali.pk - Multi-Role Authentication Platform

Mali.pk is a comprehensive platform for Pakistan's gardening and plant care community,
supporting 5 roles: Customer, Gardener, Nursery Vendor, Plant Doctor, and Admin.

---

## Architecture

### Dual API Layer

- **REST API**: `/api/v1/` - Existing Express.js routes preserved 100%
- **GraphQL API**: `/graphql` - New NestJS gateway with full schema

### Multi-Role Authentication

- JWT access tokens (15min) + HttpOnly refresh tokens (7 days)
- Role-based routing after login
- Provider application status tracking

### Media Pipeline

- Multer for local file uploads
- Cloudinary integration for optimized media
- Automatic format detection and compression

---

## Quick Start

### Prerequisites

- Node.js 20+
- MongoDB 6+
- Cloudinary account
- `.env` file with required variables

### Environment Variables

Create `.env` in `backend/`:

```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/mali_pk
JWT_SECRET=your-32-char-secret
JWT_REFRESH_SECRET=your-different-32-char-secret
COOKIE_SAME_SITE=strict
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
CLIENT_URL=http://localhost:5173
FRONTEND_URL=http://localhost:5173
EXISTING_API_URL=http://localhost:5000
```

### Running the Application

```bash
# Start frontend
cd frontend
npm run dev

# Start backend (Express + legacy routes)
cd backend
npm run dev

# Start NestJS gateway
cd backend/nestjs-gateway
npm run start:dev
```

### Available Endpoints

#### REST API (`/api/v1/`)

- `POST /api/v1/users/register` - Register with role selection
- `POST /api/v1/users/login` - Login (all roles)
- `GET /api/v1/users/profile` - Protected profile
- `POST /api/v1/providers` - Provider registration
- `GET /api/v1/products` - Product listing
- etc.

#### GraphQL API (`/graphql`)

```graphql
query {
  products(category: "plants", featured: true) {
    _id name price image
  }
}

mutation {
  createProduct(input: {
    name: "Rose Plant"
    slug: "rose-plant"
    description: "Fresh rose plant"
    price: 500
    category: "plants"
  }) {
    _id name price
  }
}
```

---

## Role-Based Routing

| Role | Post-Login Route |
| ---- | ---------------- |
| Customer | `/customer-dashboard` |
| Gardener | `/provider-dashboard` |
| Plant Doctor | `/plant-doctor-dashboard` |
| Nursery Vendor | `/provider-dashboard` |
| Admin | `/admin` |

---

## Key Features

### 1. Multi-Role Authentication

- Unified registration/login flow
- Role selection during signup
- Graceful handling of pending provider applications

### 2. Media Upload Pipeline

```bash
# Upload image to Cloudinary
POST /api/v1/upload
  - FormData with 'image' file field
  - Returns secure_url
```

### 3. DataLoader Integration

- Batch loading for Products and Users
- Prevents N+1 query problems in GraphQL
- Cached per request

### 4. Security Hardening

- Helmet.js security headers
- Rate limiting per IP
- CORS configuration
- XSS protection
- Content Security Policy

### 5. Technical SEO

- Sitemap.xml generation
- robots.txt configuration
- JSON-LD structured data
- Open Graph & Twitter Cards
- Meta tag optimization

---

## CI/CD Pipeline

GitHub Actions workflow at `.github/workflows/ci-cd.yml`:

- Lint, test, and build all services
- Deploy frontend to Vercel
- Deploy backend and gateway services

---

## Project Structure

```
mali.pk/
├── backend/                    # Express.js legacy API
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   └── middlewares/
├── frontend/                   # React + Vite
│   ├── src/
│   │   ├── pages/              # Page components
│   │   ├── auth/               # Auth context & routes
│   │   └── seo/                # SEO assets
│   └── index.html
├── backend/nestjs-gateway/     # New NestJS dual API layer
│   ├── src/
│   │   ├── auth/               # JWT + Passport strategies
│   │   ├── users/              # User management
│   │   ├── providers/          # Gardener/vendor/doctor modules
│   │   ├── products/           # Product catalog
│   │   ├── graphql/            # GraphQL schema & resolvers
│   │   └── common/             # Cloudinary, DataLoader, Security
│   └── package.json
└── .github/
    └── workflows/
        └── ci-cd.yml
```

---

## Contributing

1. Fork the repository
2. Create a feature branch
3. Follow the coding standards
4. Run `npm run lint` and `npm test`
5. Submit a Pull Request

---

## License

MIT
