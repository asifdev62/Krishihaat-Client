"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { cn } from "cn";
import { toast } from "sonner";
import { AuthLoadingScreen } from "@/components/auth/auth-loading";
import { AuthHeader, AuthShell } from "@/components/auth/auth-shell";
import {
  CircleAlertIcon,
  LockIcon,
  MailIcon,
} from "@/components/auth/auth-icons";
import { GoogleIcon } from "@/components/auth/google-icon";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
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

const fieldClass =
  "h-11 rounded-xl bg-background/80 pl-10 pr-3 text-sm shadow-xs transition-all";

const labelClass = "mb-1.5 block text-sm font-semibold text-foreground";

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
    <p id={id} className="mt-1.5 text-xs leading-5 text-destructive">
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
    <AuthShell>
      <AuthHeader
        title="Welcome back"
        description="Login with your email and password to manage orders, harvests and payments."
      />

      <CardContent className="px-5 py-6 sm:px-8">
        <form
          noValidate
          onSubmit={handleSubmit}
          className="space-y-5"
          aria-busy={isSubmitting || isGoogleLoading}
        >
          {formError ? (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-xs leading-5 text-destructive"
            >
              <CircleAlertIcon className="mt-0.5 size-3.5 shrink-0" />
              <span>{formError}</span>
            </div>
          ) : null}

          <div>
            <label htmlFor="email" className={labelClass}>
              Email address
            </label>
            <div className="relative">
              <MailIcon className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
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
                className={fieldClass}
              />
            </div>
            <FieldError id="email-error" message={errors.email} />
          </div>

          <div>
            <label htmlFor="password" className={labelClass}>
              Password
            </label>
            <div className="relative">
              <LockIcon className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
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
                className={cn(fieldClass, "pr-14")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-controls="password"
                aria-pressed={showPassword}
                className={cn(
                  "absolute top-1/2 right-1.5 -translate-y-1/2 rounded-lg px-2 py-1 text-[0.7rem] font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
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
            className={cn(
              "h-11 w-full rounded-xl px-4 text-sm font-semibold shadow-md shadow-primary/20 sm:text-base",
              focusRing
            )}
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

          <div className="flex items-center gap-2.5" aria-hidden="true">
            <span className="h-px flex-1 bg-border/80" />
            <span className="text-[0.65rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              or
            </span>
            <span className="h-px flex-1 bg-border/80" />
          </div>

          <Button
            type="button"
            variant="outline"
            size="lg"
            disabled={isSubmitting || isGoogleLoading}
            onClick={() => void handleGoogleSignIn()}
            className={cn(
              "h-11 w-full rounded-xl border-border/80 bg-background/70 px-4 text-sm font-semibold",
              focusRing
            )}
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

      <CardFooter className="justify-center border-t border-border/70 bg-muted/35 px-5 py-4 text-sm text-muted-foreground">
        <span>
          New to KrishiHaat?{" "}
          <Link
            href={signUpHref}
            className={cn(
              "font-semibold text-primary underline-offset-4 hover:text-primary/80 hover:underline",
              focusRing
            )}
          >
            Create an account
          </Link>
        </span>
      </CardFooter>
    </AuthShell>
  );
}
