const prisma = require('../config/database');
const AppError = require('../utils/AppError');

class AddressService {
  // Create new address
  async createAddress(userId, addressData) {
    const {
      type = 'HOME',
      fullName,
      phone,
      addressLine1,
      addressLine2,
      city,
      state,
      pincode,
      landmark,
      isDefault = false,
    } = addressData;

    // If this is marked as default, unset other default addresses
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId, isDefault: true },
        data: { isDefault: false },
      });
    }

    const address = await prisma.address.create({
      data: {
        userId,
        type,
        fullName,
        phone,
        addressLine1,
        addressLine2,
        city,
        state,
        pincode,
        landmark,
        isDefault,
      },
    });

    return address;
  }

  // Get all addresses for user
  async getUserAddresses(userId) {
    const addresses = await prisma.address.findMany({
      where: { userId },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });

    return addresses;
  }

  // Get address by ID
  async getAddressById(addressId, userId) {
    const address = await prisma.address.findUnique({
      where: { id: addressId },
    });

    if (!address) {
      throw new AppError('Address not found', 404);
    }

    if (address.userId !== userId) {
      throw new AppError('Unauthorized', 403);
    }

    return address;
  }

  // Update address
  async updateAddress(addressId, userId, updateData) {
    // Verify address belongs to user
    const existingAddress = await this.getAddressById(addressId, userId);

    // If updating to default, unset other defaults
    if (updateData.isDefault) {
      await prisma.address.updateMany({
        where: { userId, isDefault: true, id: { not: addressId } },
        data: { isDefault: false },
      });
    }

    const address = await prisma.address.update({
      where: { id: addressId },
      data: updateData,
    });

    return address;
  }

  // Delete address
  async deleteAddress(addressId, userId) {
    // Verify address belongs to user
    await this.getAddressById(addressId, userId);

    await prisma.address.delete({
      where: { id: addressId },
    });

    return true;
  }

  // Set default address
  async setDefaultAddress(addressId, userId) {
    // Verify address belongs to user
    await this.getAddressById(addressId, userId);

    // Unset other default addresses
    await prisma.address.updateMany({
      where: { userId, isDefault: true },
      data: { isDefault: false },
    });

    // Set this as default
    const address = await prisma.address.update({
      where: { id: addressId },
      data: { isDefault: true },
    });

    return address;
  }
}

module.exports = new AddressService();
