import { NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

export async function POST(req: Request) {
  try {
    // Shared R2 credentials from environment variables
    const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
    const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
    const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;

    // Validate shared credentials
    if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
      console.error("Missing R2 environment variables:", {
        hasAccountId: !!R2_ACCOUNT_ID,
        hasAccessKey: !!R2_ACCESS_KEY_ID,
        hasSecretKey: !!R2_SECRET_ACCESS_KEY,
      });
      return NextResponse.json(
        { error: "R2 configuration not set. Please configure environment variables in Vercel." },
        { status: 500 }
      );
    }

    // Route target bucket based on caller plugin/script
    const pluginId = req.headers.get("X-Plugin-ID");
    let bucketName: string | undefined;
    let publicUrl: string | undefined;

    if (pluginId === "weekly-updates") {
      bucketName = process.env.R2_BUCKET_WEEKLY;
      publicUrl = process.env.R2_PUBLIC_URL_WEEKLY;
    } else if (pluginId === "variant-merch") {
      bucketName = process.env.R2_BUCKET_MERCH;
      publicUrl = process.env.R2_PUBLIC_URL_MERCH;
    } else {
      // Backward compatibility fallback
      bucketName = process.env.R2_BUCKET_NAME;
      publicUrl = process.env.R2_PUBLIC_URL;
    }

    if (!bucketName || !publicUrl) {
      return NextResponse.json(
        { error: "Missing bucket/public URL env vars for this plugin route." },
        { status: 500 }
      );
    }

    // Initialize S3 client for R2 (S3-compatible)
    const s3Client = new S3Client({
      region: "auto",
      endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId: R2_ACCESS_KEY_ID,
        secretAccessKey: R2_SECRET_ACCESS_KEY,
      },
    });

    // Get file path from headers
    const filePath = req.headers.get("X-File-Path");

    if (!filePath) {
      return NextResponse.json(
        { error: "Missing X-File-Path header" },
        { status: 400 }
      );
    }

    // Read the file data from request body
    const arrayBuffer = await req.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Upload to R2
    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: filePath,
      Body: buffer,
      ContentType: "image/png",
      // Make it publicly accessible (if your R2 bucket allows public access)
      // ACL: "public-read", // Uncomment if needed
    });

    await s3Client.send(command);

    // Return the public URL
    const uploadedFileUrl = `${publicUrl}/${filePath}`;

    return NextResponse.json({
      success: true,
      url: uploadedFileUrl,
      path: filePath,
      pluginId: pluginId || "default",
    });
  } catch (error) {
    console.error("Error uploading to R2:", error);
    return NextResponse.json(
      { error: "Failed to upload file", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}
