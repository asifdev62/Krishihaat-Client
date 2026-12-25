"use client";

import Link from "next/link";
import {
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { cn } from "cn";
import { toast } from "sonner";
import {
  useAuth,
  type AuthUser,
} from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { buildSignInPath, ROLE_LABELS } from "@/lib/auth-roles";
import { DISTRICT_GROUPS } from "@/lib/districts";
import {
  hasProfileChanges,
  mapProfileUpdateError,
  PROFILE_ADDRESS_MAX_LENGTH,
  PROFILE_IMAGE_URL_MAX_LENGTH,
  toProfileFormValues,
  toUpdateProfilePayload,
  validateProfileForm,
  type ProfileActionError,
  type ProfileFormErrors,
  type ProfileFormField,
  type ProfileFormValues,
} from "@/lib/profile";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const readOnlyInputClassName =
  "h-10 cursor-default bg-muted/50 px-3 text-muted-foreground focus-visible:border-input focus-visible:ring-0";

const ALLOWED_PROFILE_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024;

function BrandMark() {
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        focusable="false"
        className="size-5"
      >
        <path
          d="M20.5 3.5C12.8 4 7.4 7.4 6.2 13.3c-.4 2.1.2 3.9 1.4 5.1 1.3 1.3 3.1 1.8 5.1 1.2 6.2-1.6 8.6-7.3 7.8-16.1Z"
          fill="currentColor"
        />
        <path
          d="M5 20c2.8-4.3 6.6-7.2 11.5-9.3"
          stroke="var(--primary)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

function UserIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className ?? "size-4"}
    >
      <path d="M20 21a8 8 0 0 0-16 0" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function ProfileAvatar({
  image,
  name,
}: {
  image?: string | null;
  name: string;
}) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const showImage = Boolean(image && failedImageUrl !== image);

  return (
    <span className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary text-primary ring-1 ring-primary/10">
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image ?? ""}
          alt={`${name}'s profile photo`}
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setFailedImageUrl(image ?? null)}
          className="size-full object-cover"
        />
      ) : (
        <UserIcon className="size-9" />
      )}
    </span>
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) {
    return null;
  }

  return (
    <p id={id} className="mt-1.5 text-sm text-destructive">
      {message}
    </p>
  );
}

function ProfileLoading() {
  return (
    <div
      role="status"
      aria-label="Loading profile"
      className="mx-auto flex w-full max-w-xl flex-col items-center gap-3 py-16 text-sm text-muted-foreground"
    >
      <span
        aria-hidden="true"
        className="size-6 animate-spin rounded-full border-2 border-border border-t-primary"
      />
      <span>Loading profile...</span>
    </div>
  );
}

function ProfileLoadError({
  onRetry,
}: {
  onRetry: () => Promise<void>;
}) {
  const [isRetrying, setIsRetrying] = useState(false);

  async function handleRetry() {
    setIsRetrying(true);

    try {
      await onRetry();
    } finally {
      setIsRetrying(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 rounded-2xl border border-destructive/30 bg-destructive/10 px-6 py-10 text-center">
      <div>
        <h1 className="font-heading text-2xl font-semibold tracking-tight text-destructive">
          Couldn&apos;t load your profile
        </h1>
        <p className="mt-2 text-sm leading-6 text-destructive/90">
          We couldn&apos;t load your account details. Check your connection and
          try again, or sign in again if your session expired.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={isRetrying}
          onClick={handleRetry}
          className={cn("h-10 px-4", focusRing)}
        >
          {isRetrying ? "Retrying..." : "Try again"}
        </Button>
        <Link
          href={buildSignInPath("/dashboard/profile")}
          className={cn(
            "inline-flex h-10 items-center justify-center rounded-lg px-4 text-sm font-medium text-primary underline-offset-4 hover:underline",
            focusRing
          )}
        >
          Sign in again
        </Link>
      </div>
    </div>
  );
}

function ProfileContent({ user }: { user: AuthUser }) {
  const { refetch } = useAuth();
  const isOperator = user.role === "operator";
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [form, setForm] = useState<ProfileFormValues>(() =>
    toProfileFormValues(user)
  );
  const [errors, setErrors] = useState<ProfileFormErrors>({});
  const [formError, setFormError] = useState<ProfileActionError | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);

  function clearFeedback() {
    setFormError(null);
    setSuccessMessage(null);
  }

  async function handlePhotoSelected(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";

    if (!file) {
      return;
    }

    setPhotoError(null);
    clearFeedback();

    if (!ALLOWED_PROFILE_IMAGE_TYPES.has(file.type)) {
      const message = "Choose a JPEG, PNG or WebP image.";
      setPhotoError(message);
      toast.error(message);
      return;
    }

    if (file.size > MAX_PROFILE_IMAGE_BYTES) {
      const message = "Image must be 5 MB or smaller.";
      setPhotoError(message);
      toast.error(message);
      return;
    }

    setIsUploadingPhoto(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/profile/image", {
        method: "POST",
        body: formData,
      });

      let payload: { image?: unknown; error?: unknown } = {};

      try {
        payload = (await response.json()) as {
          image?: unknown;
          error?: unknown;
        };
      } catch {
        payload = {};
      }

      if (!response.ok || typeof payload.image !== "string") {
        const message =
          typeof payload.error === "string"
            ? payload.error
            : "We couldn't upload your photo. Please try again.";
        setPhotoError(message);
        toast.error(message);
        return;
      }

      const uploadedUrl = payload.image;
      setForm((previous) => ({ ...previous, image: uploadedUrl }));
      setErrors((previous) => {
        if (!previous.image) {
          return previous;
        }

        const next = { ...previous };
        delete next.image;
        return next;
      });

      let sessionRefreshFailed = false;

      try {
        await refetch();
      } catch {
        sessionRefreshFailed = true;
      }

      setSuccessMessage(
        sessionRefreshFailed
          ? "Photo uploaded, but we couldn't refresh your session. Please reload to see it in the header."
          : "Profile photo updated successfully."
      );
      toast.success("Profile photo updated.");
    } catch {
      const message = "We couldn't upload your photo. Please try again.";
      setPhotoError(message);
      toast.error(message);
    } finally {
      setIsUploadingPhoto(false);
    }
  }

  function updateField(field: ProfileFormField, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }));
    setErrors((previous) => {
      if (!previous[field]) {
        return previous;
      }

      const next = { ...previous };
      delete next[field];
      return next;
    });
    clearFeedback();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearFeedback();

    const nextErrors = validateProfileForm(form, user.role);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    if (!hasProfileChanges(form, user)) {
      setSuccessMessage("Your profile is already up to date.");
      toast.info("Your profile is already up to date.");
      return;
    }

    const payload = toUpdateProfilePayload(form, user.role);
    setIsSaving(true);

    try {
      const { error } = await authClient.updateUser(payload);

      if (error) {
        const mappedError = mapProfileUpdateError(error);
        setFormError(mappedError);
        toast.error(mappedError.message);
        return;
      }
    } catch (error) {
      const mappedError = mapProfileUpdateError(error);
      setFormError(mappedError);
      toast.error(mappedError.message);
      return;
    } finally {
      setIsSaving(false);
    }

    let sessionRefreshFailed = false;

    try {
      await refetch();
    } catch {
      sessionRefreshFailed = true;
    }

    setForm({
      name: payload.name,
      image: payload.image ?? "",
      phone: payload.phone,
      district: payload.district,
      address: payload.address,
      farmName: isOperator ? payload.farmName ?? "" : form.farmName,
    });
    setErrors({});
    setSuccessMessage(
      sessionRefreshFailed
        ? "Profile updated successfully, but we couldn't refresh your session. Please reload to see the latest header details."
        : "Profile updated successfully."
    );
    toast.success("Profile updated successfully.");
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <Card className="w-full gap-0 rounded-2xl border border-border/80 bg-card p-0 shadow-sm ring-0">
        <CardHeader className="items-center justify-items-center gap-2 border-b border-border px-6 py-6 text-center sm:px-8">
          <div className="mb-1 flex items-center justify-center gap-2.5">
            <BrandMark />
            <span className="font-heading text-2xl leading-none font-semibold tracking-tight text-foreground">
              KrishiHaat
            </span>
          </div>
          <CardTitle className="font-heading text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
            My Profile
          </CardTitle>
          <CardDescription className="text-sm leading-6 text-muted-foreground">
            View and manage your KrishiHaat account details.
          </CardDescription>
        </CardHeader>

        <CardContent className="px-6 py-6 sm:px-8">
          <div className="flex flex-col items-center gap-3 text-center">
            <ProfileAvatar image={form.image || null} name={user.name} />
            <div className="flex flex-col items-center gap-1.5">
              <input
                ref={fileInputRef}
                id="profile-photo-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={isSaving || isUploadingPhoto}
                onChange={(event) => void handlePhotoSelected(event)}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isSaving || isUploadingPhoto}
                onClick={() => fileInputRef.current?.click()}
                className={cn(
                  "h-9 rounded-full border-primary/20 px-4 text-xs font-semibold text-primary hover:border-primary/40 hover:bg-secondary/60",
                  focusRing
                )}
              >
                {isUploadingPhoto ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="size-3.5 animate-spin rounded-full border-2 border-primary/30 border-t-primary"
                    />
                    Uploading...
                  </>
                ) : (
                  "Upload photo"
                )}
              </Button>
              <p className="text-xs text-muted-foreground">
                JPEG, PNG or WebP · up to 5 MB
              </p>
              {photoError ? (
                <p
                  role="alert"
                  className="max-w-xs text-xs leading-5 text-destructive"
                >
                  {photoError}
                </p>
              ) : null}
            </div>
            <div className="min-w-0">
              <p className="font-heading text-xl font-semibold tracking-tight break-words text-foreground">
                {user.name}
              </p>
              <p className="mt-0.5 text-sm break-words text-muted-foreground">
                {user.email}
              </p>
            </div>
          </div>

          <div className="my-6 h-px bg-border" />

          <form
            noValidate
            onSubmit={handleSubmit}
            className="space-y-5"
            aria-busy={isSaving || isUploadingPhoto}
          >
            <div>
              <h2 className="font-heading text-lg font-semibold tracking-tight text-primary">
                Edit profile
              </h2>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Update your profile photo, contact details, district and
                address. Email, role and verification status are managed by
                KrishiHaat and cannot be changed here.
              </p>
            </div>

            {formError ? (
              <div
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm leading-6 text-destructive"
              >
                <p>{formError.message}</p>
                {formError.requiresSignIn ? (
                  <Link
                    href={buildSignInPath("/dashboard/profile")}
                    className={cn(
                      "mt-1 inline-flex font-semibold underline underline-offset-4",
                      focusRing
                    )}
                  >
                    Sign in again
                  </Link>
                ) : null}
              </div>
            ) : null}

            {successMessage ? (
              <div
                role="status"
                className="rounded-lg border border-primary/20 bg-secondary px-4 py-3 text-sm leading-6 text-secondary-foreground"
              >
                {successMessage}
              </div>
            ) : null}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-name"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Full name
                </label>
                <Input
                  id="profile-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={form.name}
                  onChange={(event) =>
                    updateField("name", event.target.value)
                  }
                  disabled={isSaving}
                  placeholder="Enter your full name"
                  aria-invalid={Boolean(errors.name) || undefined}
                  aria-describedby={
                    errors.name ? "profile-name-error" : undefined
                  }
                  className="h-10 px-3"
                />
                <FieldError id="profile-name-error" message={errors.name} />
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Email address
                </label>
                <Input
                  id="profile-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={user.email}
                  readOnly
                  aria-describedby="profile-email-hint"
                  className={readOnlyInputClassName}
                />
                <p
                  id="profile-email-hint"
                  className="mt-1.5 text-xs leading-5 text-muted-foreground"
                >
                  Email changes are not available from profile settings.
                </p>
              </div>

              <div>
                <label
                  htmlFor="profile-phone"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Phone number
                </label>
                <Input
                  id="profile-phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  value={form.phone}
                  onChange={(event) =>
                    updateField("phone", event.target.value)
                  }
                  disabled={isSaving}
                  placeholder="e.g. 01712345678"
                  aria-invalid={Boolean(errors.phone) || undefined}
                  aria-describedby={
                    errors.phone
                      ? "profile-phone-error"
                      : "profile-phone-hint"
                  }
                  className="h-10 px-3"
                />
                <p
                  id="profile-phone-hint"
                  className="mt-1.5 text-xs leading-5 text-muted-foreground"
                >
                  Use 10–15 digits. Spaces, dashes, parentheses and a leading +
                  are allowed.
                </p>
                <FieldError id="profile-phone-error" message={errors.phone} />
              </div>

              <div>
                <label
                  htmlFor="profile-district"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  District
                </label>
                <select
                  id="profile-district"
                  name="district"
                  required
                  value={form.district}
                  onChange={(event) =>
                    updateField("district", event.target.value)
                  }
                  disabled={isSaving}
                  aria-invalid={Boolean(errors.district) || undefined}
                  aria-describedby={
                    errors.district ? "profile-district-error" : undefined
                  }
                  className={cn(
                    "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/20",
                    focusRing
                  )}
                >
                  <option value="">Select district</option>
                  {DISTRICT_GROUPS.map((group) => (
                    <optgroup key={group.division} label={group.division}>
                      {group.districts.map((districtName) => (
                        <option key={districtName} value={districtName}>
                          {districtName}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <FieldError
                  id="profile-district-error"
                  message={errors.district}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="profile-image"
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                Or use a photo URL
              </label>
              <Input
                id="profile-image"
                name="image"
                type="url"
                inputMode="url"
                autoComplete="url"
                value={form.image}
                onChange={(event) => updateField("image", event.target.value)}
                disabled={isSaving}
                placeholder="https://example.com/profile-photo.jpg"
                aria-invalid={Boolean(errors.image) || undefined}
                aria-describedby={
                  errors.image ? "profile-image-error" : "profile-image-hint"
                }
                className="h-10 px-3"
              />
              <p
                id="profile-image-hint"
                className="mt-1.5 text-xs leading-5 text-muted-foreground"
              >
                Enter a valid HTTP or HTTPS image URL, up to{" "}
                {PROFILE_IMAGE_URL_MAX_LENGTH} characters. Leave blank to
                remove your photo.
              </p>
              <FieldError id="profile-image-error" message={errors.image} />
            </div>

            <div>
              <label
                htmlFor="profile-role"
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                Account role
              </label>
              <Input
                id="profile-role"
                name="role"
                type="text"
                value={ROLE_LABELS[user.role]}
                readOnly
                aria-describedby="profile-role-hint"
                className={readOnlyInputClassName}
              />
              <p
                id="profile-role-hint"
                className="mt-1.5 text-xs leading-5 text-muted-foreground"
              >
                Role and operator verification status are read-only and managed
                by KrishiHaat.
              </p>
            </div>

            <div>
              <label
                htmlFor="profile-address"
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                Address
              </label>
              <textarea
                id="profile-address"
                name="address"
                rows={3}
                autoComplete="street-address"
                value={form.address}
                onChange={(event) =>
                  updateField("address", event.target.value)
                }
                disabled={isSaving}
                placeholder="Enter your full address"
                aria-invalid={Boolean(errors.address) || undefined}
                aria-describedby={
                  errors.address
                    ? "profile-address-error"
                    : "profile-address-hint"
                }
                className={cn(
                  "min-h-24 w-full rounded-lg border border-input bg-background px-3 py-2 text-base text-foreground shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm",
                  focusRing
                )}
              />
              <p
                id="profile-address-hint"
                className="mt-1.5 text-xs leading-5 text-muted-foreground"
              >
                Optional. Up to {PROFILE_ADDRESS_MAX_LENGTH} characters.
              </p>
              <FieldError id="profile-address-error" message={errors.address} />
            </div>

            {isOperator ? (
              <div>
                <label
                  htmlFor="profile-farm-name"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Farm or group name
                </label>
                <Input
                  id="profile-farm-name"
                  name="farmName"
                  type="text"
                  autoComplete="organization"
                  required
                  value={form.farmName}
                  onChange={(event) =>
                    updateField("farmName", event.target.value)
                  }
                  disabled={isSaving}
                  placeholder="e.g. Sundarban Organic Farmers Group"
                  aria-invalid={Boolean(errors.farmName) || undefined}
                  aria-describedby={
                    errors.farmName
                      ? "profile-farm-name-error"
                      : "profile-farm-name-hint"
                  }
                  className="h-10 px-3"
                />
                <p
                  id="profile-farm-name-hint"
                  className="mt-1.5 text-xs leading-5 text-muted-foreground"
                >
                  Required for operator accounts. This name is shown on your
                  harvest batches.
                </p>
                <FieldError
                  id="profile-farm-name-error"
                  message={errors.farmName}
                />
              </div>
            ) : null}

            <Button
              type="submit"
              size="lg"
              disabled={isSaving || isUploadingPhoto}
              className={cn(
                "h-11 w-full px-5 text-base sm:w-auto",
                focusRing
              )}
            >
              {isSaving ? (
                <>
                  <span
                    aria-hidden="true"
                    className="size-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground"
                  />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export function ProfileView() {
  const { user, isPending, refetch } = useAuth();

  if (isPending) {
    return <ProfileLoading />;
  }

  if (!user) {
    return <ProfileLoadError onRetry={refetch} />;
  }

  return <ProfileContent key={user.id} user={user} />;
}
