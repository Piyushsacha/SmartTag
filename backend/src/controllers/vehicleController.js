import Vehicle from '../models/Vehicle.js';
import Message from '../models/Message.js';
import { generateSmartTagId } from '../utils/tokens.js';
import { generateQRCode, generateQRBuffer } from '../services/qrService.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../services/cloudinaryService.js';
import { generateVehicleCardPDF } from '../services/pdfService.js';
import User from '../models/User.js';
import { AppError, asyncHandler, paginate, getPaginationMeta } from '../utils/helpers.js';
import { logActivity } from '../services/activityService.js';

export const createVehicle = asyncHandler(async (req, res) => {
  const smartTagId = generateSmartTagId();
  const qrCode = await generateQRCode(smartTagId);

  const vehicleData = {
    ...req.body,
    owner: req.user._id,
    smartTagId,
    qrCode: { dataUrl: qrCode.dataUrl, cloudinaryUrl: qrCode.cloudinaryUrl },
  };

  if (req.file) {
    const result = await uploadToCloudinary(req.file.buffer, 'smarttag/vehicles');
    vehicleData.image = { public_id: result.public_id, url: result.secure_url };
  }

  const vehicle = await Vehicle.create(vehicleData);

  await logActivity({
    userId: req.user._id,
    action: 'Vehicle created',
    entity: 'vehicle',
    entityId: vehicle._id,
    details: { smartTagId },
    ip: req.ip,
  });

  res.status(201).json({ success: true, message: 'Vehicle added', vehicle });
});

export const getMyVehicles = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, search, vehicleType, fuelType } = req.query;
  const filter = { owner: req.user._id, isActive: true };

  if (search) {
    filter.$or = [
      { vehicleNumber: { $regex: search, $options: 'i' } },
      { brand: { $regex: search, $options: 'i' } },
      { model: { $regex: search, $options: 'i' } },
      { smartTagId: { $regex: search, $options: 'i' } },
    ];
  }
  if (vehicleType) filter.vehicleType = vehicleType;
  if (fuelType) filter.fuelType = fuelType;

  const total = await Vehicle.countDocuments(filter);
  const vehicles = await paginate(
    Vehicle.find(filter).sort({ createdAt: -1 }),
    page,
    limit
  );

  res.status(200).json({
    success: true,
    vehicles,
    pagination: getPaginationMeta(total, page, limit),
  });
});

export const getVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findOne({ _id: req.params.id, owner: req.user._id });
  if (!vehicle) throw new AppError('Vehicle not found', 404);
  res.status(200).json({ success: true, vehicle });
});

export const getVehicleBySmartTag = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findOne({
    smartTagId: req.params.smartTagId,
    isActive: true,
  }).populate('owner', 'name');

  if (!vehicle) throw new AppError('SmartTag not found', 404);

  res.status(200).json({
    success: true,
    vehicle: {
      _id: vehicle._id,
      brand: vehicle.brand,
      model: vehicle.model,
      color: vehicle.color,
      vehicleType: vehicle.vehicleType,
      vehicleNumber: vehicle.vehicleNumber.replace(/(.{2}).*(.{2})/, '$1****$2'),
      smartTagId: vehicle.smartTagId,
      image: vehicle.image,
    },
  });
});

export const updateVehicle = asyncHandler(async (req, res) => {
  let vehicle = await Vehicle.findOne({ _id: req.params.id, owner: req.user._id });
  if (!vehicle) throw new AppError('Vehicle not found', 404);

  const updates = { ...req.body };
  delete updates.smartTagId;
  delete updates.owner;
  delete updates.qrCode;

  if (req.file) {
    if (vehicle.image?.public_id) await deleteFromCloudinary(vehicle.image.public_id);
    const result = await uploadToCloudinary(req.file.buffer, 'smarttag/vehicles');
    updates.image = { public_id: result.public_id, url: result.secure_url };
  }

  vehicle = await Vehicle.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true,
  });

  await logActivity({
    userId: req.user._id,
    action: 'Vehicle updated',
    entity: 'vehicle',
    entityId: vehicle._id,
    ip: req.ip,
  });

  res.status(200).json({ success: true, message: 'Vehicle updated', vehicle });
});

export const deleteVehicle = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findOne({ _id: req.params.id, owner: req.user._id });
  if (!vehicle) throw new AppError('Vehicle not found', 404);

  vehicle.isActive = false;
  await vehicle.save();

  await logActivity({
    userId: req.user._id,
    action: 'Vehicle deleted',
    entity: 'vehicle',
    entityId: vehicle._id,
    ip: req.ip,
  });

  res.status(200).json({ success: true, message: 'Vehicle removed' });
});

export const updateParkingLocation = asyncHandler(async (req, res) => {
  const { lat, lng, address } = req.body;
  const vehicle = await Vehicle.findOne({ _id: req.params.id, owner: req.user._id });
  if (!vehicle) throw new AppError('Vehicle not found', 404);

  vehicle.parkingLocation = { lat, lng, address, updatedAt: new Date() };
  vehicle.parkingHistory.push({ lat, lng, address, parkedAt: new Date() });

  // Keep only last 50 parking records
  if (vehicle.parkingHistory.length > 50) {
    vehicle.parkingHistory = vehicle.parkingHistory.slice(-50);
  }

  await vehicle.save();
  res.status(200).json({ success: true, message: 'Parking location updated', vehicle });
});

export const downloadQR = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findOne({ _id: req.params.id, owner: req.user._id });
  if (!vehicle) throw new AppError('Vehicle not found', 404);

  const buffer = await generateQRBuffer(vehicle.smartTagId);
  res.set('Content-Type', 'image/png');
  res.set('Content-Disposition', `attachment; filename="${vehicle.smartTagId}-qr.png"`);
  res.send(buffer);
});

export const downloadVehicleCard = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findOne({ _id: req.params.id, owner: req.user._id });
  if (!vehicle) throw new AppError('Vehicle not found', 404);

  const user = await User.findById(req.user._id);
  const pdfBuffer = await generateVehicleCardPDF(vehicle, user);

  res.set('Content-Type', 'application/pdf');
  res.set('Content-Disposition', `attachment; filename="${vehicle.smartTagId}-card.pdf"`);
  res.send(pdfBuffer);
});

export const regenerateQR = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findOne({ _id: req.params.id, owner: req.user._id });
  if (!vehicle) throw new AppError('Vehicle not found', 404);

  const qrCode = await generateQRCode(vehicle.smartTagId);
  vehicle.qrCode = { dataUrl: qrCode.dataUrl, cloudinaryUrl: qrCode.cloudinaryUrl };
  await vehicle.save();

  res.status(200).json({ success: true, message: 'QR code regenerated', qrCode: vehicle.qrCode });
});

export const getParkingHistory = asyncHandler(async (req, res) => {
  const vehicle = await Vehicle.findOne({ _id: req.params.id, owner: req.user._id })
    .select('parkingHistory parkingLocation');
  if (!vehicle) throw new AppError('Vehicle not found', 404);

  res.status(200).json({
    success: true,
    current: vehicle.parkingLocation,
    history: vehicle.parkingHistory.reverse(),
  });
});
