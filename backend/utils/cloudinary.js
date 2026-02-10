const cloudinary = require('cloudinary').v2;
const { Readable } = require('stream');

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

/**
 * Upload image to Cloudinary from buffer
 * @param {Buffer} buffer - Image buffer
 * @param {string} folder - Cloudinary folder name
 * @returns {Promise<Object>} - Upload result
 */
const uploadImage = (buffer, folder = 'products') => {
    return new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
            {
                folder: `rideease/${folder}`,
                resource_type: 'auto',
                transformation: [
                    { width: 1000, height: 1000, crop: 'limit' },
                    { quality: 'auto' },
                    { fetch_format: 'auto' },
                ],
            },
            (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            }
        );

        // Create readable stream from buffer
        const readableStream = Readable.from(buffer);
        readableStream.pipe(uploadStream);
    });
};

/**
 * Upload multiple images to Cloudinary
 * @param {Array<Buffer>} buffers - Array of image buffers
 * @param {string} folder - Cloudinary folder name
 * @returns {Promise<Array<string>>} - Array of uploaded image URLs
 */
const uploadMultipleImages = async (buffers, folder = 'products') => {
    const uploadPromises = buffers.map((buffer) => uploadImage(buffer, folder));
    const results = await Promise.all(uploadPromises);
    return results.map((result) => result.secure_url);
};

/**
 * Delete image from Cloudinary
 * @param {string} publicId - Image public ID
 * @returns {Promise<Object>} - Delete result
 */
const deleteImage = async (publicId) => {
    try {
        const result = await cloudinary.uploader.destroy(publicId);
        return result;
    } catch (error) {
        throw new Error(`Failed to delete image: ${error.message}`);
    }
};

/**
 * Extract public ID from Cloudinary URL
 * @param {string} url - Cloudinary URL
 * @returns {string} - Public ID
 */
const getPublicIdFromUrl = (url) => {
    const matches = url.match(/\/([^\/]+)\.[^\.]+$/);
    return matches ? matches[1] : null;
};

/**
 * Delete multiple images from Cloudinary
 * @param {Array<string>} urls - Array of Cloudinary URLs
 * @returns {Promise<Array>} - Array of delete results
 */
const deleteMultipleImages = async (urls) => {
    const publicIds = urls
        .map((url) => {
            // Extract public ID from URL
            const regex = /rideease\/[^\/]+\/([^\.]+)/;
            const match = url.match(regex);
            return match ? `rideease/${match[0].split('/').slice(-2).join('/')}` : null;
        })
        .filter(Boolean);

    if (publicIds.length === 0) return [];

    try {
        const result = await cloudinary.api.delete_resources(publicIds);
        return result;
    } catch (error) {
        console.error('Error deleting images:', error);
        throw new Error(`Failed to delete images: ${error.message}`);
    }
};

module.exports = {
    cloudinary,
    uploadImage,
    uploadMultipleImages,
    deleteImage,
    deleteMultipleImages,
    getPublicIdFromUrl,
};
