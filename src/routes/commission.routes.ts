import { Router } from 'express';
import { 
  getCommissions, 
  getCommissionById, 
  markCommissionPaid,
  getCreatorCommissionSummary
} from '../controllers/commission.controller';

const router = Router();

// GET /api/commissions - Get all commissions (with optional filters)
router.get('/', getCommissions);

// GET /api/commissions/creator/:creatorId/summary - Get creator's commission summary
router.get('/creator/:creatorId/summary', getCreatorCommissionSummary);

// PUT /api/commissions/:id/pay - Mark commission as paid
router.put('/:id/pay', markCommissionPaid);

// GET /api/commissions/:id - Get commission by ID
router.get('/:id', getCommissionById);

export default router;

