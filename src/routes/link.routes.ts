 import { Router } from 'express';
import { 
  generateLink, 
  getLinks, 
  getLinkById, 
  getLinkByShortCode 
} from '../controllers/link.controller';

const router = Router();

// POST /api/links - Generate a new affiliate link
router.post('/', generateLink);

// GET /api/links/code/:code - Get link by short code (specific route first)
router.get('/code/:code', getLinkByShortCode);

// GET /api/links/ - Get all links (before /:id to avoid conflicts)
router.get('/', getLinks);

// GET /api/links/:id - Get link by ID (will match UUID format)
router.get('/:id', getLinkById);

export default router;

