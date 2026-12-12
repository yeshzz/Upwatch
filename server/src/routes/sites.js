import { Router } from 'express';
import * as sites from '../controllers/siteController.js';

const router = Router();

router.get('/', sites.listSites);
router.post('/', sites.createSite);
router.delete('/:id', sites.deleteSite);
router.post('/:id/check', sites.checkNow);
router.get('/:id/history', sites.getHistory);

export default router;
