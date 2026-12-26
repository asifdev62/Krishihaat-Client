"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { cn } from "cn";
import { toast } from "sonner";
import { ConfirmActionDialog } from "@/components/operator/confirm-action-dialog";
import {
  useAuth,
  type AuthUser,
} from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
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

const selectClassName =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/20";

const textareaClassName =
  "min-h-24 w-full rounded-lg border border-input bg-background px-3 py-2 text-base text-foreground shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/20 md:text-sm";

const ALLOWED_PROFILE_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);
const MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024;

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

function CameraIcon({ className }: { className?: string }) {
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
      <path d="M4 8h3l1.5-2h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13" r="3.2" />
    </svg>
  );
}

function MailIcon({ className }: { className?: string }) {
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
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </svg>
  );
}

function LogOutIcon({ className }: { className?: string }) {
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
      <path d="M10 17l5-5-5-5" />
      <path d="M15 12H4" />
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
    </svg>
  );
}

function ProfileAvatar({
  image,
  name,
  className,
}: {
  image?: string | null;
  name: string;
  className?: string;
}) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const showImage = Boolean(image && failedImageUrl !== image);

  return (
    <span
      className={cn(
        "flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary text-primary ring-1 ring-primary/10",
        className
      )}
    >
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
        <UserIcon className="size-11" />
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
      className="mx-auto w-full max-w-5xl space-y-5"
    >
      <div className="h-52 animate-pulse rounded-3xl border border-border/80 bg-card sm:h-56" />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)]">
        <div className="h-64 animate-pulse rounded-2xl border border-border/80 bg-card" />
        <div className="h-96 animate-pulse rounded-2xl border border-border/80 bg-card" />
      </div>
      <span className="sr-only">Loading profile...</span>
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
  const router = useRouter();
  const { refetch, signOut } = useAuth();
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
  const [isSignOutDialogOpen, setIsSignOutDialogOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [signOutError, setSignOutError] = useState<string | null>(null);
  const hasChanges = hasProfileChanges(form, user);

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

  function handleReset() {
    if (isSaving || isUploadingPhoto) {
      return;
    }

    setForm(toProfileFormValues(user));
    setErrors({});
    setPhotoError(null);
    clearFeedback();
    toast.info("Profile changes reset.");
  }

  async function handleConfirmSignOut() {
    if (isSigningOut) {
      return;
    }

    setIsSigningOut(true);
    setSignOutError(null);

    try {
      const { error } = await signOut();

      if (error) {
        const message =
          error.message || "Unable to log out. Please try again.";
        setSignOutError(message);
        toast.error(message);
        return;
      }

      toast.success("Logged out successfully.");
      setIsSignOutDialogOpen(false);
      router.push("/");
      router.refresh();
    } catch {
      const message = "Unable to log out. Please try again.";
      setSignOutError(message);
      toast.error(message);
    } finally {
      setIsSigningOut(false);
    }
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
    <div className="mx-auto w-full max-w-5xl space-y-5">
      <Card className="gap-0 overflow-hidden rounded-3xl border border-border/80 bg-card p-0 shadow-sm ring-0">
        <div className="relative h-28 overflow-hidden bg-primary sm:h-36">
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(199,154,59,0.42),transparent_45%),radial-gradient(circle_at_85%_0%,rgba(255,253,247,0.2),transparent_42%)]"
          />
          <div
            aria-hidden="true"
            className="absolute -top-16 right-8 size-48 rounded-full border-[20px] border-primary-foreground/10"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-20 left-1/3 size-40 rounded-full bg-brand-gold/20 blur-2xl"
          />
          <div className="relative flex h-full items-start p-4 sm:p-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary-foreground/20 bg-primary-foreground/10 px-3 py-1.5 text-[0.62rem] font-semibold tracking-[0.16em] text-primary-foreground uppercase backdrop-blur-sm">
              <UserIcon className="size-3.5" />
              My Profile
            </span>
          </div>
        </div>

        <CardContent className="relative px-5 pb-5 sm:px-7 sm:pb-6">
          <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
              <div className="relative w-fit">
                <ProfileAvatar
                  image={form.image || null}
                  name={user.name}
                  className="size-24 border-4 border-card bg-secondary text-primary shadow-md ring-1 ring-primary/10 sm:size-28"
                />
                <button
                  type="button"
                  aria-label="Upload profile photo"
                  disabled={isSaving || isUploadingPhoto}
                  onClick={() => fileInputRef.current?.click()}
                  className={cn(
                    "absolute -right-1 -bottom-1 flex size-8 items-center justify-center rounded-full border-2 border-card bg-primary text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60",
                    focusRing
                  )}
                >
                  {isUploadingPhoto ? (
                    <span
                      aria-hidden="true"
                      className="size-3.5 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground"
                    />
                  ) : (
                    <CameraIcon className="size-3.5" />
                  )}
                </button>
              </div>

              <div className="min-w-0 pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-heading text-2xl font-semibold tracking-tight break-words text-foreground sm:text-3xl">
                    {user.name}
                  </h1>
                  <Badge
                    variant="outline"
                    className="h-6 border-primary/20 bg-secondary px-2.5 text-[0.62rem] font-semibold tracking-[0.1em] text-primary uppercase"
                  >
                    {ROLE_LABELS[user.role]}
                  </Badge>
                  {isOperator ? (
                    <Badge
                      variant="outline"
                      className={cn(
                        "h-6 px-2.5 text-[0.62rem] font-semibold tracking-[0.08em] uppercase",
                        user.isVerified
                          ? "border-success/25 bg-success/10 text-success"
                          : "border-warning/25 bg-warning/10 text-warning"
                      )}
                    >
                      {user.isVerified ? "Verified" : "Pending verification"}
                    </Badge>
                  ) : null}
                </div>
                <p className="mt-1 inline-flex items-center gap-1.5 text-sm break-all text-muted-foreground">
                  <MailIcon className="size-3.5 shrink-0" />
                  {user.email}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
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
                  <>
                    <CameraIcon className="size-3.5" />
                    Change photo
                  </>
                )}
              </Button>
            </div>
          </div>

          <p className="mt-3 text-xs text-muted-foreground sm:pl-32">
            JPEG, PNG or WebP · up to 5 MB
          </p>
          {photoError ? (
            <p
              role="alert"
              className="mt-1.5 max-w-md text-xs leading-5 text-destructive sm:pl-32"
            >
              {photoError}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.72fr)_minmax(0,1.28fr)] lg:items-start">
        <aside className="space-y-4">
          <Card className="gap-0 rounded-2xl border border-border/80 bg-card p-0 shadow-sm ring-0">
            <CardHeader className="border-b border-border/70 px-5 py-4">
              <CardTitle className="font-heading text-lg font-semibold tracking-tight text-primary">
                Account overview
              </CardTitle>
              <CardDescription className="text-xs leading-5 text-muted-foreground">
                Your saved details and access level.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-5 py-4">
              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-xs text-muted-foreground">Account role</dt>
                  <dd className="font-medium text-foreground">
                    {ROLE_LABELS[user.role]}
                  </dd>
                </div>
                <div className="h-px bg-border/60" />
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-xs text-muted-foreground">Email status</dt>
                  <dd
                    className={cn(
                      "font-medium",
                      user.emailVerified ? "text-success" : "text-warning"
                    )}
                  >
                    {user.emailVerified ? "Verified" : "Not verified"}
                  </dd>
                </div>
                <div className="h-px bg-border/60" />
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-xs text-muted-foreground">Phone</dt>
                  <dd className="text-right font-medium break-words text-foreground">
                    {user.phone || "Not set"}
                  </dd>
                </div>
                <div className="h-px bg-border/60" />
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-xs text-muted-foreground">District</dt>
                  <dd className="text-right font-medium text-foreground">
                    {user.district || "Not set"}
                  </dd>
                </div>
                {isOperator ? (
                  <>
                    <div className="h-px bg-border/60" />
                    <div>
                      <dt className="text-xs text-muted-foreground">
                        Farm or group
                      </dt>
                      <dd className="mt-1 font-medium break-words text-foreground">
                        {user.farmName || "Not set"}
                      </dd>
                    </div>
                  </>
                ) : null}
              </dl>
            </CardContent>
          </Card>

          <Card className="gap-0 rounded-2xl border border-destructive/20 bg-destructive/[0.04] p-0 shadow-none ring-0">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-destructive/10 text-destructive"
                >
                  <LogOutIcon className="size-4" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-heading text-base font-semibold tracking-tight text-foreground">
                    Sign out
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    End your session safely on this device. You will need to
                    sign in again to manage your orders or batches.
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="outline"
                size="lg"
                onClick={() => {
                  setSignOutError(null);
                  setIsSignOutDialogOpen(true);
                }}
                className={cn(
                  "mt-4 h-10 w-full rounded-xl border-destructive/30 text-sm font-semibold text-destructive hover:bg-destructive/10 hover:text-destructive",
                  focusRing
                )}
              >
                <LogOutIcon className="size-4" />
                Log out
              </Button>
            </CardContent>
          </Card>
        </aside>

        <Card className="gap-0 rounded-2xl border border-border/80 bg-card p-0 shadow-sm ring-0">
          <CardHeader className="border-b border-border/70 px-5 py-5 sm:px-6">
            <CardTitle className="font-heading text-xl font-semibold tracking-tight text-primary">
              Edit profile
            </CardTitle>
            <CardDescription className="text-sm leading-6 text-muted-foreground">
              Update your contact details, district, address and profile photo.
              Email, role and verification status are managed by KrishiHaat
              and cannot be changed here.
            </CardDescription>
          </CardHeader>

          <CardContent className="px-5 py-5 sm:px-6">
            <form
              noValidate
              onSubmit={handleSubmit}
              className="space-y-6"
              aria-busy={isSaving || isUploadingPhoto}
            >
              {formError ? (
                <div
                  role="alert"
                  className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm leading-6 text-destructive"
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
                  className="rounded-xl border border-primary/20 bg-secondary px-4 py-3 text-sm leading-6 text-secondary-foreground"
                >
                  {successMessage}
                </div>
              ) : null}

              <section aria-labelledby="profile-personal-heading">
                <div className="mb-4">
                  <h2
                    id="profile-personal-heading"
                    className="font-heading text-base font-semibold tracking-tight text-primary"
                  >
                    Personal information
                  </h2>
                  <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                    How KrishiHaat identifies you and reaches you about orders.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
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
                      Use 10–15 digits. Spaces, dashes, parentheses and a
                      leading + are allowed.
                    </p>
                    <FieldError
                      id="profile-phone-error"
                      message={errors.phone}
                    />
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
                      className={cn(selectClassName, focusRing)}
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
              </section>

              <div className="h-px bg-border/80" />

              <section aria-labelledby="profile-address-heading">
                <div className="mb-4">
                  <h2
                    id="profile-address-heading"
                    className="font-heading text-base font-semibold tracking-tight text-primary"
                  >
                    Address &amp; farm details
                  </h2>
                  <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                    Used for delivery coordination and operator listings.
                  </p>
                </div>

                <div className="space-y-4">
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
                      className={cn(textareaClassName, focusRing)}
                    />
                    <p
                      id="profile-address-hint"
                      className="mt-1.5 text-xs leading-5 text-muted-foreground"
                    >
                      Optional. Up to {PROFILE_ADDRESS_MAX_LENGTH} characters.
                    </p>
                    <FieldError
                      id="profile-address-error"
                      message={errors.address}
                    />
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
                        Required for operator accounts. This name is shown on
                        your harvest batches.
                      </p>
                      <FieldError
                        id="profile-farm-name-error"
                        message={errors.farmName}
                      />
                    </div>
                  ) : null}
                </div>
              </section>

              <div className="h-px bg-border/80" />

              <section aria-labelledby="profile-photo-heading">
                <div className="mb-4">
                  <h2
                    id="profile-photo-heading"
                    className="font-heading text-base font-semibold tracking-tight text-primary"
                  >
                    Profile photo URL
                  </h2>
                  <p className="mt-0.5 text-xs leading-5 text-muted-foreground">
                    Upload a photo above or paste a direct image URL here.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="profile-image"
                    className="mb-1.5 block text-sm font-semibold text-foreground"
                  >
                    Image URL
                  </label>
                  <Input
                    id="profile-image"
                    name="image"
                    type="url"
                    inputMode="url"
                    autoComplete="url"
                    value={form.image}
                    onChange={(event) =>
                      updateField("image", event.target.value)
                    }
                    disabled={isSaving}
                    placeholder="https://example.com/profile-photo.jpg"
                    aria-invalid={Boolean(errors.image) || undefined}
                    aria-describedby={
                      errors.image
                        ? "profile-image-error"
                        : "profile-image-hint"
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
              </section>

              <div className="flex flex-col-reverse gap-2.5 border-t border-border/70 pt-5 sm:flex-row sm:items-center sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={handleReset}
                  disabled={!hasChanges || isSaving || isUploadingPhoto}
                  className={cn("h-11 px-5 text-sm", focusRing)}
                >
                  Reset changes
                </Button>
                <Button
                  type="submit"
                  size="lg"
                  disabled={isSaving || isUploadingPhoto}
                  className={cn("h-11 px-5 text-sm", focusRing)}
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
              </div>
            </form>
          </CardContent>
        </Card>
      </div>

      <ConfirmActionDialog
        open={isSignOutDialogOpen}
        onOpenChange={(nextOpen) => {
          if (isSigningOut) {
            return;
          }

          setSignOutError(null);
          setIsSignOutDialogOpen(nextOpen);
        }}
        title="Log out of KrishiHaat?"
        description="You will be signed out on this device. You can sign back in anytime to manage your orders, harvests or account."
        confirmLabel="Log out"
        pendingLabel="Signing out..."
        cancelLabel="Stay signed in"
        tone="destructive"
        isPending={isSigningOut}
        error={signOutError}
        onConfirm={() => void handleConfirmSignOut()}
      />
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
