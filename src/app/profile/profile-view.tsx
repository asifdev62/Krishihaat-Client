"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { authClient, useSession } from "@/lib/auth-client";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

type ProfileUser = {
  id: string;
  name: string;
  email: string;
  image?: string | null;
};

function BrandMark() {
  return (
    <span
      aria-hidden="true"
      className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground"
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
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

function ProfileAvatar({ user }: { user: ProfileUser }) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const showImage = Boolean(user.image && failedImageUrl !== user.image);

  return (
    <span className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-secondary text-primary ring-1 ring-primary/10">
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={user.image ?? ""}
          alt={`${user.name}'s profile photo`}
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setFailedImageUrl(user.image ?? null)}
          className="size-full object-cover"
        />
      ) : (
        <UserIcon className="size-9" />
      )}
    </span>
  );
}

function ProfileLoading() {
  return (
    <main className="bg-background">
      <div className="mx-auto flex w-full max-w-(--container-page) justify-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div
          role="status"
          aria-label="Loading profile"
          className="flex flex-col items-center gap-3 py-16 text-sm text-muted-foreground"
        >
          <span
            aria-hidden="true"
            className="size-6 animate-spin rounded-full border-2 border-border border-t-primary"
          />
          <span>Loading profile...</span>
        </div>
      </div>
    </main>
  );
}

function ProfileContent({ user }: { user: ProfileUser }) {
  const { refetch } = useSession();
  const [name, setName] = useState(user.name);
  const [nameError, setNameError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNameError(null);
    setFormError(null);
    setSuccessMessage(null);

    const trimmedName = name.trim();

    if (!trimmedName) {
      setNameError("Name is required.");
      return;
    }

    if (trimmedName === user.name) {
      setSuccessMessage("Your name is already up to date.");
      return;
    }

    setIsSaving(true);

    try {
      const { error } = await authClient.updateUser({ name: trimmedName });

      if (error) {
        setFormError(
          error.message ||
            "We couldn't update your name. Please check your details and try again."
        );
        return;
      }

      setName(trimmedName);
      await refetch();
      setSuccessMessage("Your name has been updated.");
    } catch {
      setFormError(
        "We couldn't reach the authentication service. Please try again."
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <main className="bg-background">
      <div className="mx-auto flex w-full max-w-(--container-page) justify-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <Card className="w-full max-w-xl gap-0 rounded-2xl border border-border/80 bg-card p-0 shadow-sm ring-0">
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
              View and manage your account details.
            </CardDescription>
          </CardHeader>

          <CardContent className="px-6 py-6 sm:px-8">
            <div className="flex flex-col items-center gap-3 text-center">
              <ProfileAvatar user={user} />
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
              className="space-y-4"
              aria-busy={isSaving}
            >
              <div>
                <h2 className="font-heading text-lg font-semibold tracking-tight text-primary">
                  Edit profile
                </h2>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  Update your display name. Email changes are not available
                  yet.
                </p>
              </div>

              {formError ? (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm leading-6 text-destructive"
                >
                  {formError}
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
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setNameError(null);
                    setSuccessMessage(null);
                  }}
                  disabled={isSaving}
                  placeholder="Enter your full name"
                  aria-invalid={Boolean(nameError) || undefined}
                  aria-describedby={nameError ? "profile-name-error" : undefined}
                  className="h-10 px-3"
                />
                {nameError ? (
                  <p
                    id="profile-name-error"
                    className="mt-1.5 text-sm text-destructive"
                  >
                    {nameError}
                  </p>
                ) : null}
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={isSaving}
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
                  "Save changes"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}

export function ProfileView() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user;

  useEffect(() => {
    if (!isPending && !user) {
      router.replace("/sign-in");
    }
  }, [isPending, user, router]);

  if (isPending || !user) {
    return <ProfileLoading />;
  }

  return <ProfileContent key={user.id} user={user} />;
}
