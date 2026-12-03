import express from 'express';
import {
  getTempItems,
  createTempItem,
  createSampleTempItem,
} from '../controllers/tempController.js';

const router = express.Router();

router.get('/', getTempItems);
router.post('/', createTempItem);
router.get('/test-save', createSampleTempItem);

export default router;
