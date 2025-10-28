# PopCom Backend

Affiliate marketing platform backend built with Node.js, TypeScript, and Prisma.

## Tech Stack

- **Node.js** - JavaScript runtime
- **TypeScript** - Type-safe JavaScript
- **Express** - Web framework
- **Prisma** - Next-generation ORM
- **PostgreSQL** - Database

## Core Features

✅ **Campaign Management** - Brands create campaigns with commission rates  
✅ **Affiliate Links** - Unique trackable links per creator  
✅ **Sales Tracking** - Automated attribution and commission calculation  
✅ **Commission Management** - Track earnings and payouts  

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- PostgreSQL database

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
Create a `.env` file in the root directory:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/popcom?schema=public"
```

3. Generate Prisma Client:
```bash
npm run prisma:generate
```

4. Run database migrations:
```bash
npm run prisma:migrate
```

### Development

Run the development server:
```bash
npm run dev
```

### Build and Production

Build the project:
```bash
npm run build
```

Run production build:
```bash
npm start
```

## Available Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build TypeScript to JavaScript
- `npm start` - Run production build
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:push` - Push schema changes to database
- `npm run prisma:studio` - Open Prisma Studio GUI

## Workflows

### 1. Sales Tracking Workflow

**How it works:**
1. Creator shares their unique affiliate link
2. User clicks link → tracked in database
3. User purchases on brand's website
4. Brand sends webhook to PopCom with order details
5. System automatically:
   - Creates Sale record
   - Calculates commission (orderTotal × commissionRate)
   - Creates Commission record (status: PENDING)
   - Updates link stats (saleCount++, totalRevenue)
6. Creator can track earnings in dashboard

**Example:**
```
Campaign: 15% commission
Link: pop.co/abc123
User purchases: $100
→ Auto-creates $15 commission for creator
```

### 2. Link Generation Workflow

**How it works:**
1. Brand creates campaign with commission rate
2. Creator requests to join campaign
3. System generates unique short code (e.g., "abc123")
4. Full tracking URL created: `pop.co/abc123`
5. Link tracks:
   - Clicks count
   - Sales count
   - Total revenue generated
   - Conversion rate

**Features:**
- One link per creator+campaign combination
- Prevents duplicate links
- Real-time stats update
- Short code system for easy sharing

## API Endpoints

### Campaigns
- `POST /api/campaigns` - Create campaign
- `GET /api/campaigns` - List campaigns
- `GET /api/campaigns/:id` - Get campaign

### Links
- `POST /api/links` - Generate link
- `GET /api/links` - List links
- `GET /api/links/:id` - Get link details

### Sales
- `POST /api/sales` - Record sale (webhook)
- `GET /api/sales` - List sales
- `GET /api/sales/:id` - Get sale

### Commissions
- `GET /api/commissions` - List commissions
- `PUT /api/commissions/:id/pay` - Mark as paid
- `GET /api/commissions/creator/:id/summary` - Earnings summary

See `docs/API.md` for complete documentation.

## Project Structure

```
popComBackend/
├── src/
│   ├── controllers/    # Business logic
│   ├── routes/         # API routes
│   ├── db/             # Database config
│   └── server.ts       # Express setup
├── prisma/
│   └── schema.prisma   # Database schema
├── docs/
│   └── API.md         # API documentation
└── package.json
```

## Database Schema

- **User** - Creators & Brands
- **Campaign** - Marketing campaigns
- **Link** - Affiliate links
- **Sale** - Purchase records
- **Commission** - Creator earnings
