import express from 'express';
import {
  createVehicle,
  getMyVehicles,
  getVehicle,
  getVehicleBySmartTag,
  updateVehicle,
  deleteVehicle,
  updateParkingLocation,
  downloadQR,
  downloadVehicleCard,
  regenerateQR,
  getParkingHistory,
} from '../controllers/vehicleController.js';
import { protect } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadSingle } from '../middleware/upload.js';
import { vehicleValidation, mongoIdValidation, smartTagValidation } from '../middleware/validators.js';

const router = express.Router();

// Public route
router.get('/public/:smartTagId', smartTagValidation, validate, getVehicleBySmartTag);

router.use(protect);

router.post('/', uploadSingle('image'), vehicleValidation, validate, createVehicle);
router.get('/', getMyVehicles);
router.get('/:id', mongoIdValidation, validate, getVehicle);
router.put('/:id', mongoIdValidation, uploadSingle('image'), validate, updateVehicle);
router.delete('/:id', mongoIdValidation, validate, deleteVehicle);
router.put('/:id/parking', mongoIdValidation, validate, updateParkingLocation);
router.get('/:id/parking-history', mongoIdValidation, validate, getParkingHistory);
router.get('/:id/qr-download', mongoIdValidation, validate, downloadQR);
router.get('/:id/card-download', mongoIdValidation, validate, downloadVehicleCard);
router.post('/:id/regenerate-qr', mongoIdValidation, validate, regenerateQR);

export default router;
