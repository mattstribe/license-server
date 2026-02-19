# Step-by-Step Setup Guide for Export Upload

## Overview
You're adding a new API endpoint to your **existing** `license-server` Vercel project. This endpoint will handle uploading graphics to Cloudflare R2.

---

## Step 1: Install the AWS SDK Package Locally (Optional but Recommended)

If you want to test locally first:

```bash
cd "/Users/mattstreibich/Photo Stribe LLC/STRIBE MEDIA/AUTOMATIONS/license/license-server"
npm install @aws-sdk/client-s3
```

**Note:** Vercel will automatically install this when you deploy, but installing locally lets you test first.

---

## Step 2: Get Your Cloudflare R2 Credentials

1. **Go to Cloudflare Dashboard**
   - Visit: https://dash.cloudflare.com/
   - Log in to your account

2. **Navigate to R2**
   - Click "R2" in the left sidebar
   - You should see your bucket (the one you're using for logos)

3. **Create/Get API Token**
   - Click on your bucket name
   - Go to "Settings" tab
   - Scroll down to "R2 API Tokens" section
   - Click "Create API token"
   - **Permissions**: Select "Object Read & Write"
   - **TTL**: Leave blank (no expiration) or set a date
   - Click "Create API Token"
   - **IMPORTANT**: Copy these values immediately (you won't see them again):
     - **Access Key ID** (starts with something like `a1b2c3d4...`)
     - **Secret Access Key** (long string)

4. **Get Your Account ID**
   - In the R2 dashboard, look at the URL or the page header
   - It's usually shown in the format: `https://dash.cloudflare.com/[ACCOUNT_ID]/r2`
   - Or look for "Account ID" in the R2 overview page

5. **Get Your Bucket Name**
   - This is the name of your R2 bucket (the one you're using for logos)
   - You should already know this from your logo setup

6. **Get Your Public URL**
   - You already have this: `https://pub-3c06366d547445298c77e04b7c3c77ad.r2.dev`
   - This is your R2 public domain

---

## Step 3: Add Environment Variables to Vercel

1. **Go to Vercel Dashboard**
   - Visit: https://vercel.com/dashboard
   - Log in

2. **Find Your Project**
   - Look for your `license-server` project
   - Click on it

3. **Go to Settings**
   - Click "Settings" tab at the top
   - Click "Environment Variables" in the left sidebar

4. **Add These 5 Environment Variables:**

   Click "Add New" for each one:

   | Variable Name | Value | Where to Get It |
   |--------------|-------|-----------------|
   | `R2_ACCOUNT_ID` | Your Cloudflare Account ID | Step 2.4 above |
   | `R2_ACCESS_KEY_ID` | Your Access Key ID | Step 2.3 above (from API token) |
   | `R2_SECRET_ACCESS_KEY` | Your Secret Access Key | Step 2.3 above (from API token) |
   | `R2_BUCKET_NAME` | Your bucket name | Step 2.5 above |
   | `R2_PUBLIC_URL` | `https://pub-3c06366d547445298c77e04b7c3c77ad.r2.dev` | Step 2.6 above |

   **Important:**
   - For each variable, select **all environments** (Production, Preview, Development)
   - Click "Save" after adding each one

---

## Step 4: Deploy to Vercel

After adding the environment variables, you need to trigger a new deployment:

1. **Option A: Push to Git** (if you're using Git)
   ```bash
   git add .
   git commit -m "Add export upload API endpoint"
   git push
   ```
   Vercel will automatically deploy

2. **Option B: Manual Deploy**
   - In Vercel dashboard, go to your project
   - Click "Deployments" tab
   - Click "Redeploy" on the latest deployment
   - Or push the new files via Vercel CLI

---

## Step 5: Get Your API URL

After deployment:

1. Go to your Vercel project dashboard
2. Look at the "Domains" section
3. Copy your deployment URL (e.g., `https://license-server-stribe.vercel.app`)
4. Your upload API will be at: `https://your-domain.vercel.app/api/upload`

---

## Step 6: Update Plugin Configuration

In `exportHandler.js`, update:

```javascript
const EXPORT_CDN_ENABLED = true;
const EXPORT_UPLOAD_API_URL = "https://license-server-stribe.vercel.app/api/upload";
```

Replace `license-server-stribe.vercel.app` with your actual Vercel domain.

---

## Step 7: Test It

1. Run a standings/schedule/stats update in the plugin
2. Check the Vercel function logs to see if uploads are working
3. Check your R2 bucket to see if files appear in the `exports/` folder

---

## Troubleshooting

**If uploads fail:**
- Check Vercel function logs (Deployments → Click deployment → Functions → `/api/upload`)
- Verify all environment variables are set correctly
- Make sure your R2 API token has "Object Read & Write" permissions
- Check that your bucket name matches exactly

**If you can't find your Account ID:**
- Go to Cloudflare Dashboard → Click your profile (top right) → Your account ID is shown there

