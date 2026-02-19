import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { licenseKey, userEmail } = await req.json();

    // ✅ Log what we're working with (TEMPORARILY)
    console.log("Received licenseKey:", licenseKey);
    console.log("Received userEmail:", userEmail);

    // ✅ Load env LICENSE_KEYS (comma-separated pairs)
    const rawLicenses = process.env.LICENSE_KEYS || "";
    console.log("Raw LICENSE_KEYS:", rawLicenses);

    // ✅ Convert to dictionary map: { KEY: EMAIL }
    const LICENSE_MAP: Record<string, string> = rawLicenses
      .split(",")
      .reduce((acc, pair) => {
        const [key, email] = pair.split(":");
        if (key && email) acc[key.trim()] = email.trim();
        return acc;
      }, {} as Record<string, string>);

    console.log("Parsed LICENSE_MAP:", LICENSE_MAP);

    // ✅ Validate
    const isValid = LICENSE_MAP[licenseKey] === userEmail;

    return NextResponse.json({ valid: isValid });
  } catch (error) {
    console.error("Error in /api/verify-license:", error);
    return NextResponse.json({ valid: false, error: "Invalid request" }, { status: 400 });
  }
}
