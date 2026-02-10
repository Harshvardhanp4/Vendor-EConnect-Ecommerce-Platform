const express = require('express');
const router = express.Router();
const addressController = require('../controllers/address.controller');
const { protect } = require('../middlewares/auth');

// All user routes require authentication
router.use(protect);

// Address routes
router.post('/addresses', addressController.createAddress);
router.get('/addresses', addressController.getUserAddresses);
router.get('/addresses/:id', addressController.getAddressById);
router.put('/addresses/:id', addressController.updateAddress);
router.delete('/addresses/:id', addressController.deleteAddress);
router.patch('/addresses/:id/default', addressController.setDefaultAddress);

module.exports = router;
