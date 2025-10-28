import { Router } from 'express';
import { 
  recordSale, 
  getSales, 
  getSaleById, 
  getSaleByOrderId 
} from '../controllers/sale.controller';

const router = Router();

// POST /api/sales - Record a sale (webhook)
router.post('/', recordSale);

// GET /api/sales - Get all sales (with optional filters)
router.get('/', getSales);

// GET /api/sales/order/:orderId - Get sale by order ID
router.get('/order/:orderId', getSaleByOrderId);

// GET /api/sales/:id - Get sale by ID
router.get('/:id', getSaleById);

export default router;

