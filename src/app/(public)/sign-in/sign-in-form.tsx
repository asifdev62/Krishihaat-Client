"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { cn } from "cn";
import { toast } from "sonner";
import { AuthLoadingScreen } from "@/components/auth/auth-loading";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { signIn } from "@/lib/auth-client";
import {
  buildSignUpPath,
  getPostAuthRedirectPath,
  normalizeUserRole,
} from "@/lib/auth-roles";
import { env } from "@/lib/env";

type FormValues = {
  email: string;
  password: string;
};

type FieldErrors = Partial<Record<keyof FormValues, string>>;

type SignInFormProps = {
  redirectTo?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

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

function GoogleIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
      className="size-4 shrink-0"
    >
      <path
        fill="#4285F4"
        d="M21.35 11.1h-9.18v3.48h5.27c-.23 1.5-1.7 4.4-5.27 4.4a5.98 5.98 0 0 1 0-11.96c1.7 0 2.84.72 3.5 1.34l2.39-2.3C16.37 4.48 14.17 3.5 12.17 3.5a8.5 8.5 0 1 0 0 17c4.91 0 8.16-3.45 8.16-8.3 0-.56-.06-.98-.13-1.4Z"
      />
      <path
        fill="#34A853"
        d="M12.17 20.5c2.3 0 4.22-.76 5.63-2.06l-2.69-2.08c-.73.51-1.7.87-2.94.87-2.38 0-4.4-1.58-5.12-3.76H4.25v2.15a8.5 8.5 0 0 0 7.92 4.88Z"
      />
      <path
        fill="#FBBC05"
        d="M7.05 13.47a5.1 5.1 0 0 1 0-3.24V8.08H4.25a8.5 8.5 0 0 0 0 7.54l2.8-2.15Z"
      />
      <path
        fill="#EA4335"
        d="M12.17 6.94c1.66 0 2.78.72 3.42 1.32l2.5-2.44C16.53 4.34 14.47 3.5 12.17 3.5a8.5 8.5 0 0 0-7.92 4.58l2.8 2.15c.72-2.18 2.74-3.29 5.12-3.29Z"
      />
    </svg>
  );
}

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  const trimmedEmail = values.email.trim();

  if (!trimmedEmail) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  }

  return errors;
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

export function SignInForm({ redirectTo = "" }: SignInFormProps) {
  const router = useRouter();
  const { user, isPending, refetch } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const signUpHref = buildSignUpPath(redirectTo);

  useEffect(() => {
    if (isPending || !user) {
      return;
    }

    router.replace(getPostAuthRedirectPath(user, redirectTo));
    router.refresh();
  }, [isPending, redirectTo, router, user]);

  if (isPending || user) {
    return (
      <AuthLoadingScreen
        label={
          user ? "Redirecting to your dashboard..." : "Checking your session..."
        }
      />
    );
  }

  function clearError(field: keyof FormValues) {
    setErrors((previous) => {
      if (!previous[field]) {
        return previous;
      }

      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const values: FormValues = { email, password };
    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        const message =
          error.message ||
          "We couldn't sign you in. Please check your email and password and try again.";
        setFormError(message);
        toast.error(message);
        return;
      }

      setPassword("");
      toast.success("Signed in successfully.");

      const role = normalizeUserRole(
        (data?.user as { role?: unknown } | undefined)?.role
      );

      await refetch();

      router.replace(
        getPostAuthRedirectPath({ role }, redirectTo || undefined)
      );
      router.refresh();
    } catch {
      const message =
        "We couldn't reach the authentication service. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleGoogleSignIn() {
    if (isSubmitting || isGoogleLoading) {
      return;
    }

    setFormError(null);
    setIsGoogleLoading(true);

    try {
      const callbackPath = redirectTo || "/dashboard";
      const callbackURL = new URL(callbackPath, env.siteUrl).toString();
      const { error } = await signIn.social({
        provider: "google",
        callbackURL,
      });

      if (error) {
        const message =
          error.message ||
          "We couldn't start Google sign-in. Please try again.";
        setFormError(message);
        toast.error(message);
      }
    } catch {
      const message =
        "We couldn't reach the authentication service. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      setIsGoogleLoading(false);
    }
  }

  return (
    <main className="bg-background">
      <div className="mx-auto flex w-full max-w-(--container-page) justify-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <Card className="w-full max-w-lg gap-0 rounded-2xl border border-border/80 bg-card p-0 shadow-sm ring-0">
          <CardHeader className="items-center justify-items-center gap-2 border-b border-border px-6 py-6 text-center sm:px-8">
            <div className="mb-2 flex items-center justify-center gap-2.5">
              <BrandMark />
              <span className="font-heading text-2xl leading-none font-semibold tracking-tight text-foreground">
                KrishiHaat
              </span>
            </div>
            <CardTitle className="font-heading text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
              Sign in to your account
            </CardTitle>
            <CardDescription className="text-sm leading-6 text-muted-foreground">
              Enter your email and password to continue.
            </CardDescription>
          </CardHeader>

          <CardContent className="px-6 py-6 sm:px-8">
            <form
              noValidate
              onSubmit={handleSubmit}
              className="space-y-5"
              aria-busy={isSubmitting || isGoogleLoading}
            >
              {formError ? (
                <div
                  role="alert"
                  className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm leading-6 text-destructive"
                >
                  {formError}
                </div>
              ) : null}

              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Email address
                </label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    clearError("email");
                  }}
                  disabled={isSubmitting || isGoogleLoading}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email) || undefined}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  className="h-10 px-3"
                />
                <FieldError id="email-error" message={errors.email} />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Password
                </label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      clearError("password");
                    }}
                    disabled={isSubmitting || isGoogleLoading}
                    placeholder="Enter your password"
                    aria-invalid={Boolean(errors.password) || undefined}
                    aria-describedby={
                      errors.password ? "password-error" : undefined
                    }
                    className="h-10 px-3 pr-16"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-controls="password"
                    aria-pressed={showPassword}
                    className={cn(
                      "absolute top-1/2 right-2 -translate-y-1/2 rounded-md px-2 py-1 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                      focusRing
                    )}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
                <FieldError id="password-error" message={errors.password} />
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting || isGoogleLoading}
                className={cn("h-11 w-full px-5 text-base", focusRing)}
              >
                {isSubmitting ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="size-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground"
                    />
                    Signing in...
                  </>
                ) : (
                  "Sign in"
                )}
              </Button>

              <div className="flex items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 bg-border" />
                <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  or
                </span>
                <span className="h-px flex-1 bg-border" />
              </div>

              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={isSubmitting || isGoogleLoading}
                onClick={() => void handleGoogleSignIn()}
                className={cn("h-11 w-full px-5 text-base", focusRing)}
              >
                {isGoogleLoading ? (
                  <>
                    <span
                      aria-hidden="true"
                      className="size-4 animate-spin rounded-full border-2 border-border border-t-primary"
                    />
                    Redirecting to Google...
                  </>
                ) : (
                  <>
                    <GoogleIcon />
                    Continue with Google
                  </>
                )}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="justify-center border-t border-border bg-muted/50 px-6 py-4 text-sm text-muted-foreground">
            <span>
              Don&apos;t have an account?{" "}
              <Link
                href={signUpHref}
                className={cn(
                  "font-semibold text-primary underline-offset-4 hover:underline",
                  focusRing
                )}
              >
                Sign up
              </Link>
            </span>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
