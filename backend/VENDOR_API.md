# Vendor Product Management with Image Upload

## Setup Complete! ✅

Your vendor functionality with Cloudinary image upload is now ready to use.

### Cloudinary Configuration
- **Cloud Name**: dkuzkyf3d
- **API Key**: 977523727642633
- **Folder**: rideease/products (for products), rideease/vendors (for logos)

---

## API Endpoints

### 1. Create Vendor Profile
**POST** `/api/vendors`
- **Auth**: Required (JWT Bearer Token)
- **Role**: VENDOR
- **Body** (JSON):
```json
{
  "businessName": "My Store",
  "businessEmail": "store@example.com",
  "businessPhone": "+1234567890",
  "description": "We sell great products",
  "gstNumber": "22AAAAA0000A1Z5",
  "panNumber": "ABCDE1234F"
}
```

### 2. Update Vendor Profile (with Logo)
**PUT** `/api/vendors/profile`
- **Auth**: Required
- **Role**: VENDOR (must be approved)
- **Content-Type**: multipart/form-data
- **Fields**:
  - `logo` (file): Image file (max 5MB)
  - `businessName` (text)
  - `description` (text)
  - etc.

### 3. Create Product with Images
**POST** `/api/vendors/products`
- **Auth**: Required
- **Role**: VENDOR (must be approved)
- **Content-Type**: multipart/form-data
- **Fields**:
  - `images` (files): Up to 5 image files (max 5MB each)
  - `name` (text): Product name
  - `description` (text): Product description
  - `price` (number): Product price
  - `categoryId` (text): Category UUID
  - `stock` (number): Stock quantity
  - `sku` (text): SKU code (optional)
  - `tags` (JSON array): ["tag1", "tag2"] (optional)

**Example using Postman/Insomnia:**
```
Key: images (File) | Value: [select multiple image files]
Key: name (Text) | Value: "Red T-Shirt"
Key: description (Text) | Value: "Comfortable cotton t-shirt"
Key: price (Text) | Value: "29.99"
Key: categoryId (Text) | Value: "uuid-of-category"
Key: stock (Text) | Value: "100"
```

### 4. Update Product with Images
**PUT** `/api/vendors/products/:productId`
- **Auth**: Required
- **Role**: VENDOR (must be approved)
- **Content-Type**: multipart/form-data
- **Fields**:
  - `images` (files): New image files to add (optional)
  - `existingImages` (JSON string): Array of existing image URLs to keep
  - Other product fields to update

**Example:**
```
Key: images (File) | Value: [new image files]
Key: existingImages (Text) | Value: ["https://res.cloudinary.com/...jpg"]
Key: name (Text) | Value: "Updated Product Name"
Key: price (Text) | Value: "39.99"
```

### 5. Get Vendor Products
**GET** `/api/vendors/products`
- **Auth**: Required
- **Role**: VENDOR
- Returns all products for the authenticated vendor

### 6. Delete Product
**DELETE** `/api/vendors/products/:productId`
- **Auth**: Required
- **Role**: VENDOR
- Deletes the product

---

## Frontend Integration

### Using FormData for Image Upload

```javascript
// Create product with images
const createProduct = async (productData, imageFiles) => {
  const formData = new FormData();
  
  // Add images
  imageFiles.forEach((file) => {
    formData.append('images', file);
  });
  
  // Add other fields
  formData.append('name', productData.name);
  formData.append('description', productData.description);
  formData.append('price', productData.price);
  formData.append('categoryId', productData.categoryId);
  formData.append('stock', productData.stock);
  
  const response = await fetch('/api/vendors/products', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      // Don't set Content-Type, browser will set it with boundary
    },
    body: formData,
  });
  
  return response.json();
};
```

### React Example with File Input

```jsx
const ProductForm = () => {
  const [files, setFiles] = useState([]);
  
  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    files.forEach(file => formData.append('images', file));
    formData.append('name', name);
    formData.append('price', price);
    // ... other fields
    
    const response = await api.post('/vendors/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <input
        type="file"
        multiple
        accept="image/*"
        onChange={handleFileChange}
        max="5"
      />
      {/* Other form fields */}
    </form>
  );
};
```

---

## Image Upload Features

✅ **Automatic Optimization**
- Images are resized to max 1000x1000px
- Auto quality adjustment
- Auto format conversion (WebP support)

✅ **Security**
- File type validation (images only)
- File size limit (5MB per file)
- Maximum 5 images per product

✅ **Storage**
- Organized in folders: `rideease/products/` and `rideease/vendors/`
- Secure URLs returned
- Easy to delete and manage

---

## Testing

### 1. Start Backend Server
```bash
cd backend
npm run dev
```

### 2. Test with Postman
1. Set request to POST
2. URL: `http://localhost:5000/api/vendors/products`
3. Authorization: Bearer Token
4. Body: form-data
5. Add fields and select image files
6. Send request

### 3. Check Response
```json
{
  "success": true,
  "message": "Product created successfully",
  "data": {
    "id": "uuid",
    "name": "Product Name",
    "images": [
      "https://res.cloudinary.com/dkuzkyf3d/image/upload/v1234567890/rideease/products/filename.jpg"
    ],
    ...
  }
}
```

---

## Troubleshooting

### Error: "Vendor profile not found"
- Make sure you've created a vendor profile first
- Use POST `/api/vendors` to create profile

### Error: "Vendor account is pending"
- Your vendor account needs admin approval
- Status must be "APPROVED" to add products

### Error: "File too large"
- Each image must be under 5MB
- Compress images before uploading

### Error: "Only image files allowed"
- Only image formats accepted (jpg, png, webp, etc.)
- Check file MIME type

---

## Next Steps

1. ✅ Cloudinary configured
2. ✅ Image upload middleware ready
3. ✅ Vendor routes updated
4. ✅ Product creation with images working

**Ready to test!** 🚀

Now you can:
- Create vendor profile
- Upload product images
- Manage vendor products
- Update products with new images
