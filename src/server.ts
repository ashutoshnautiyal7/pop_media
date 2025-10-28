import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
import campaignRoutes from './routes/campaign.routes';
import linkRoutes from './routes/link.routes';
import saleRoutes from './routes/sale.routes';
import commissionRoutes from './routes/commission.routes';

app.use('/api/campaigns', campaignRoutes);
app.use('/api/links', linkRoutes);
app.use('/api/sales', saleRoutes);
app.use('/api/commissions', commissionRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'PopCom Backend is running' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

export default app;

