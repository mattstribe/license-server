# Export Upload API Setup

This API endpoint handles uploading exported graphics from the Photoshop plugin to Cloudflare R2.

## Setup Instructions

### 1. Install Dependencies

```bash
npm install @aws-sdk/client-s3
```

### 2. Configure Environment Variables

Add these to your Vercel project environment variables (or `.env.local` for local development):

```
R2_ACCOUNT_ID=your-r2-account-id
R2_ACCESS_KEY_ID=your-r2-access-key-id
R2_SECRET_ACCESS_KEY=your-r2-secret-access-key
R2_BUCKET_WEEKLY=your-weekly-bucket-name
R2_PUBLIC_URL_WEEKLY=https://your-weekly-public-url.r2.dev
R2_BUCKET_MERCH=your-merch-bucket-name
R2_PUBLIC_URL_MERCH=https://your-merch-public-url.r2.dev
```

Optional fallback (legacy/single-bucket mode):
```
R2_BUCKET_NAME=your-default-bucket-name
R2_PUBLIC_URL=https://your-default-public-url.r2.dev
```

### 3. Get Your R2 Credentials

1. Go to Cloudflare Dashboard → R2
2. Select your bucket
3. Go to "Manage R2 API Tokens"
4. Create a new API token with:
   - **Permissions**: Object Read & Write
   - **TTL**: Set as needed (or leave blank for no expiration)

### 4. Configure R2 Bucket for Public Access (Optional)

If you want the uploaded files to be publicly accessible:

1. Go to your R2 bucket settings
2. Enable "Public Access" or configure a custom domain
3. Update `R2_PUBLIC_URL_WEEKLY` and `R2_PUBLIC_URL_MERCH` to match each bucket's public URL

### 5. Update Plugin Configuration

In `exportHandler.js`, set:

```javascript
const EXPORT_CDN_ENABLED = true;
const EXPORT_UPLOAD_API_URL = "https://your-vercel-app.vercel.app/api/upload";
```

Replace `your-vercel-app` with your actual Vercel deployment URL.

## API Endpoint

**POST** `/api/upload`

**Headers:**
- `X-File-Path`: The path/key in R2 (e.g., "exports/VIBHL/week1/Standings/VICM12_Standings_1.png")
- `X-File-Name`: The filename (optional, for logging)
- `X-Plugin-ID`: Which plugin is uploading (`weekly-updates` or `variant-merch`)

**Body:**
- Binary PNG file data

**Response:**
```json
{
  "success": true,
  "url": "https://pub-3c06366d547445298c77e04b7c3c77ad.r2.dev/exports/VIBHL/week1/Standings/VICM12_Standings_1.png",
  "path": "exports/VIBHL/week1/Standings/VICM12_Standings_1.png"
}
```

## Security Considerations

- The API endpoint is currently open (no authentication)
- For production, consider adding:
  - API key authentication
  - Rate limiting
  - File size limits
  - File type validation

## Testing

You can test the endpoint locally:

```bash
npm run dev
```

Then test with curl:

```bash
curl -X POST http://localhost:3000/api/upload \
  -H "X-File-Path: test/image.png" \
  -H "Content-Type: application/octet-stream" \
  --data-binary @path/to/your/image.png
```
