import { Router } from 'express';
import { createCampaign, getCampaigns, getCampaignById } from '../controllers/campaign.controller';

const router = Router();

// POST /api/campaigns - Create a new campaign
router.post('/', createCampaign);

// GET /api/campaigns - Get all campaigns
router.get('/', getCampaigns);

// GET /api/campaigns/:id - Get campaign by ID
router.get('/:id', getCampaignById);

export default router;

