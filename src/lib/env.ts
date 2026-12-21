type PublicEnvironment = {
  apiUrl: string;
  siteUrl: string;
};

function parsePublicUrl(name: string, value: string | undefined): string {
  const trimmedValue = value?.trim();

  if (!trimmedValue) {
    throw new Error(
      `Environment configuration error: missing required environment variable "${name}".`
    );
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(trimmedValue);
  } catch {
    throw new Error(
      `Environment configuration error: "${name}" must be a valid URL.`
    );
  }

  if (parsedUrl.protocol !== "http:" && parsedUrl.protocol !== "https:") {
    throw new Error(
      `Environment configuration error: "${name}" must use http or https.`
    );
  }

  return trimmedValue.replace(/\/+$/, "");
}

// Access NEXT_PUBLIC_* variables statically so Next.js can inline them in the
// browser bundle. These values are public by design and must never contain
// secrets.
const publicEnvironment: PublicEnvironment = {
  apiUrl: parsePublicUrl(
    "NEXT_PUBLIC_API_URL",
    process.env.NEXT_PUBLIC_API_URL
  ),
  siteUrl: parsePublicUrl(
    "NEXT_PUBLIC_SITE_URL",
    process.env.NEXT_PUBLIC_SITE_URL
  ),
};

export const env = publicEnvironment;
