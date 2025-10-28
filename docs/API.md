# PopCom API Documentation

## Base URL
```
http://localhost:3000
```

---

## 1. CAMPAIGN APIs

### Create Campaign
```http
POST /api/campaigns
Content-Type: application/json

{
  "brandId": "brand_uuid",
  "name": "Nike Summer Sale",
  "description": "Promote our summer collection",
  "commissionRate": 15.0,
  "isActive": true
}
```
**Response:** Returns created campaign with ID

### List Campaigns
```http
GET /api/campaigns
```
**Response:** List of all active campaigns

### Get Campaign by ID
```http
GET /api/campaigns/:id
```
**Response:** Campaign details with creator count, sales stats

---

## 2. LINK APIs

### Generate Affiliate Link
```http
POST /api/links
Content-Type: application/json

{
  "creatorId": "creator_uuid",
  "campaignId": "campaign_uuid",
  "originalUrl": "https://brand.com/product"
}
```
**Response:** 
```json
{
  "shortCode": "abc12345",
  "fullUrl": "pop.co/abc12345",
  "clickCount": 0,
  "saleCount": 0,
  "totalRevenue": 0
}
```

### List Links
```http
GET /api/links?creatorId=uuid&campaignId=uuid
```
**Response:** List of affiliate links with stats

### Get Link by ID
```http
GET /api/links/:id
```
**Response:** Link details with conversion rate

### Get Link by Code
```http
GET /api/links/code/:code
```
**Response:** Link data for tracking

---

## 3. SALES APIs

### Record Sale (Webhook)
```http
POST /api/sales
Content-Type: application/json

{
  "linkId": "link_uuid",
  "orderId": "ORD123456",
  "orderTotal": 100.00,
  "orderDate": "2024-01-15T10:00:00Z"
}
```
**Auto-actions:**
- Creates sale record
- Calculates commission (orderTotal × rate)
- Creates commission record
- Updates link stats (saleCount++, revenue)

**Response:** Sale + Commission data

### List Sales
```http
GET /api/sales?creatorId=uuid&campaignId=uuid&linkId=uuid
```
**Response:** List of sales with totals

### Get Sale by ID
```http
GET /api/sales/:id
```
**Response:** Sale details

### Get Sale by Order ID
```http
GET /api/sales/order/:orderId
```
**Response:** Sale data by order number

---

## 4. COMMISSION APIs

### List Commissions
```http
GET /api/commissions?creatorId=uuid&status=PENDING
```
**Response:** 
```json
{
  "totalCommissions": 10,
  "totalPending": 150,
  "totalPaid": 75,
  "data": [...]
}
```

### Get Commission by ID
```http
GET /api/commissions/:id
```
**Response:** Commission details

### Mark as Paid
```http
PUT /api/commissions/:id/pay
```
**Response:** Updated commission with paidAt timestamp

### Get Creator Summary
```http
GET /api/commissions/creator/:creatorId/summary
```
**Response:**
```json
{
  "totalEarnings": 250,
  "pendingAmount": 100,
  "paidAmount": 150,
  "commissions": [...]
}
```

---

## Complete Flow Example

```bash
# 1. Brand creates campaign (15% commission)
POST /api/campaigns
Body: { brandId, name: "Nike Sale", commissionRate: 15.0 }
→ Returns campaign_uuid

# 2. Creator generates affiliate link
POST /api/links
Body: { creatorId, campaignId, originalUrl }
→ Returns { shortCode: "abc123", fullUrl: "pop.co/abc123" }

# 3. User purchases via link
POST /api/sales
Body: { linkId, orderId: "ORD123", orderTotal: 100 }
→ Auto-creates $15 commission (15% of $100)

# 4. Check earnings
GET /api/commissions/creator/:creatorId/summary
→ Shows total earnings, pending, paid

# 5. Pay creator
PUT /api/commissions/:id/pay
→ Marks commission as PAID
```

---

## Key Features

✅ **Automatic Attribution** - Sales linked to creator via link
✅ **Auto Commission Calculation** - Based on campaign rate
✅ **Stats Tracking** - Clicks, sales, revenue auto-updated
✅ **Status Workflow** - PENDING → PAID
✅ **Filter Support** - By creator, campaign, link, status

---

## Database Tables

1. **User** - Creators & Brands (role-based)
2. **Campaign** - Marketing campaigns
3. **Link** - Affiliate links with short codes
4. **Sale** - Purchase records
5. **Commission** - Creator earnings

