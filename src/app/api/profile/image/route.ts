import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { cloudinary } from "@/lib/cloudinary";

export const runtime = "nodejs";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function matchesImageSignature(type: string, bytes: Uint8Array): boolean {
  if (type === "image/jpeg") {
    return (
      bytes.length >= 3 &&
      bytes[0] === 0xff &&
      bytes[1] === 0xd8 &&
      bytes[2] === 0xff
    );
  }

  if (type === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }

  if (type === "image/webp") {
    return (
      bytes.length >= 12 &&
      String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) === "RIFF" &&
      String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]) === "WEBP"
    );
  }

  return false;
}

type CloudinaryUploadOutcome =
  | { ok: true; secureUrl: string }
  | { ok: false; reason: "upload_failed" | "invalid_secure_url" };

function uploadBufferToCloudinary(
  buffer: Buffer
): Promise<CloudinaryUploadOutcome> {
  return new Promise((resolve) => {
    let settled = false;

    function settle(outcome: CloudinaryUploadOutcome) {
      if (settled) {
        return;
      }

      settled = true;
      resolve(outcome);
    }

    try {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: "krishihaat/profile-images",
          resource_type: "image",
        },
        (error, result) => {
          if (error || !result) {
            settle({ ok: false, reason: "upload_failed" });
            return;
          }

          const secureUrl = result.secure_url;

          if (typeof secureUrl !== "string") {
            settle({ ok: false, reason: "invalid_secure_url" });
            return;
          }

          let parsedUrl: URL;

          try {
            parsedUrl = new URL(secureUrl);
          } catch {
            settle({ ok: false, reason: "invalid_secure_url" });
            return;
          }

          if (parsedUrl.protocol !== "https:") {
            settle({ ok: false, reason: "invalid_secure_url" });
            return;
          }

          settle({ ok: true, secureUrl: parsedUrl.toString() });
        }
      );

      uploadStream.on("error", () => {
        settle({ ok: false, reason: "upload_failed" });
      });
      uploadStream.end(buffer);
    } catch {
      settle({ ok: false, reason: "upload_failed" });
    }
  });
}

export async function POST(request: Request) {
  let session;

  try {
    session = await auth.api.getSession({ headers: request.headers });
  } catch {
    return errorResponse(
      "We couldn't verify your session. Please try again.",
      500
    );
  }

  if (!session?.user) {
    return errorResponse(
      "You must be signed in to upload a profile image.",
      401
    );
  }

  const contentType = request.headers.get("content-type") ?? "";

  if (!contentType.toLowerCase().startsWith("multipart/form-data")) {
    return errorResponse(
      "Upload must be sent as multipart/form-data.",
      415
    );
  }

  const contentLength = Number(request.headers.get("content-length"));

  if (Number.isFinite(contentLength) && contentLength > MAX_IMAGE_BYTES + 1024 * 1024) {
    return errorResponse("Image must be 5 MB or smaller.", 413);
  }

  let formData: FormData;

  try {
    formData = await request.formData();
  } catch {
    return errorResponse("Invalid form data.", 400);
  }

  const file = formData.get("image");

  if (!(file instanceof File)) {
    return errorResponse("An image file is required.", 400);
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return errorResponse(
      "Only JPEG, PNG, and WebP images are allowed.",
      415
    );
  }

  if (file.size <= 0) {
    return errorResponse("The selected image is empty.", 400);
  }

  if (file.size > MAX_IMAGE_BYTES) {
    return errorResponse("Image must be 5 MB or smaller.", 413);
  }

  let buffer: Buffer;

  try {
    buffer = Buffer.from(await file.arrayBuffer());
  } catch {
    return errorResponse("We couldn't read the selected image.", 400);
  }

  if (!matchesImageSignature(file.type, buffer)) {
    return errorResponse(
      "The file content does not match a supported JPEG, PNG, or WebP image.",
      415
    );
  }

  const uploadResult = await uploadBufferToCloudinary(buffer);

  if (!uploadResult.ok) {
    return errorResponse(
      uploadResult.reason === "invalid_secure_url"
        ? "The image upload service returned an invalid image URL."
        : "We couldn't upload your profile image. Please try again.",
      502
    );
  }

  const secureUrl = uploadResult.secureUrl;

  try {
    await auth.api.updateUser({
      headers: request.headers,
      body: { image: secureUrl },
    });
  } catch {
    return errorResponse(
      "The image was uploaded, but we couldn't update your profile. Please try again.",
      500
    );
  }

  return NextResponse.json({ image: secureUrl }, { status: 200 });
}
