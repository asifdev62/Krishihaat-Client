"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { cn } from "cn";
import { toast } from "sonner";
import { AuthLoadingScreen } from "@/components/auth/auth-loading";
import { AuthHeader, AuthShell } from "@/components/auth/auth-shell";
import {
  BasketIcon,
  CheckIcon,
  ChevronDownIcon,
  CircleAlertIcon,
  LockIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  SproutIcon,
  UserIcon,
} from "@/components/auth/auth-icons";
import { GoogleIcon } from "@/components/auth/google-icon";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { CardContent, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { signIn, signUp } from "@/lib/auth-client";
import {
  buildSignInPath,
  getPostAuthRedirectPath,
} from "@/lib/auth-roles";
import { env } from "@/lib/env";
import {
  DISTRICT_GROUPS,
  isBangladeshDistrict,
} from "@/lib/districts";

type AccountType = "user" | "operator";

type FormValues = {
  name: string;
  email: string;
  password: string;
  phone: string;
  district: string;
  accountType: AccountType;
  farmName: string;
};

type FieldErrors = Partial<Record<keyof FormValues, string>>;

type SignUpFormProps = {
  redirectTo?: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9\s()-]+$/;

const accountTypeOptions: ReadonlyArray<{
  value: AccountType;
  label: string;
  description: string;
}> = [
  {
    value: "user",
    label: "User",
    description: "Pre-order harvests directly from verified operators.",
  },
  {
    value: "operator",
    label: "Operator",
    description:
      "Register a farm or farmer group to sell upcoming harvests.",
  },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const fieldClass =
  "h-11 rounded-xl bg-background/80 pl-10 pr-3 text-sm shadow-xs transition-all";

const labelClass = "mb-1.5 block text-sm font-semibold text-foreground";

const selectClass =
  "h-11 w-full appearance-none rounded-xl border border-input bg-background/80 pr-9 pl-10 text-sm text-foreground shadow-xs transition-all outline-none hover:border-primary/30 hover:bg-background focus-visible:border-ring focus-visible:bg-background focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:cursor-not-allowed disabled:bg-input/50 disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20";

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};

  const trimmedName = values.name.trim();
  if (!trimmedName) {
    errors.name = "Full name is required.";
  } else if (trimmedName.length > 100) {
    errors.name = "Full name must be 100 characters or fewer.";
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  } else if (values.password.length < 6) {
    errors.password = "Password must be at least 6 characters.";
  } else if (!/[a-z]/.test(values.password) || !/[A-Z]/.test(values.password)) {
    errors.password =
      "Password must include both uppercase and lowercase letters.";
  }

  const trimmedPhone = values.phone.trim();
  const phoneDigits = trimmedPhone.replace(/\D/g, "");
  if (!trimmedPhone) {
    errors.phone = "Phone number is required.";
  } else if (
    !PHONE_PATTERN.test(trimmedPhone) ||
    phoneDigits.length < 10 ||
    phoneDigits.length > 15
  ) {
    errors.phone = "Enter a valid phone number (10–15 digits).";
  }

  if (!values.district) {
    errors.district = "Select your district.";
  } else if (!isBangladeshDistrict(values.district)) {
    errors.district = "Select a valid Bangladesh district.";
  }

  if (values.accountType !== "user" && values.accountType !== "operator") {
    errors.accountType = "Choose a valid account type.";
  }

  if (values.accountType === "operator" && !values.farmName.trim()) {
    errors.farmName = "Farm or group name is required for operators.";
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

function PasswordChecklist({ password }: { password: string }) {
  const checks = [
    { label: "6+ characters", met: password.length >= 6 },
    { label: "Lowercase letter", met: /[a-z]/.test(password) },
    { label: "Uppercase letter", met: /[A-Z]/.test(password) },
  ];

  return (
    <ul
      id="password-hint"
      aria-live="polite"
      className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5"
    >
      {checks.map((check) => (
        <li
          key={check.label}
          className={cn(
            "inline-flex items-center gap-1.5 text-[0.72rem] font-medium transition-colors",
            check.met ? "text-primary" : "text-muted-foreground"
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              "flex size-3.5 shrink-0 items-center justify-center rounded-full border transition-colors",
              check.met
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background"
            )}
          >
            {check.met ? <CheckIcon className="size-2.5" /> : null}
          </span>
          {check.label}
        </li>
      ))}
    </ul>
  );
}

export function SignUpForm({ redirectTo = "" }: SignUpFormProps) {
  const router = useRouter();
  const { user, isPending, refetch } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("user");
  const [farmName, setFarmName] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const signInHref = buildSignInPath(redirectTo);
  const isBusy = isSubmitting || isGoogleLoading;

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

    if (isSubmitting || isGoogleLoading) {
      return;
    }

    setFormError(null);

    const values: FormValues = {
      name,
      email,
      password,
      phone,
      district,
      accountType,
      farmName,
    };
    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }

    setIsSubmitting(true);

    try {
      const signUpPayload = {
        name: name.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
        district,
        accountType,
        farmName: accountType === "operator" ? farmName.trim() : "",
      };
      const { error } = await signUp.email(signUpPayload);

      if (error) {
        const message =
          error.message ||
          "We couldn't create your account. Please check your details and try again.";
        setFormError(message);
        toast.error(message);
        return;
      }

      toast.success("Account created successfully. Welcome to KrishiHaat!");
      setPassword("");
      await refetch();

      router.replace(
        getPostAuthRedirectPath({ role: accountType }, redirectTo || undefined)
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

  async function handleGoogleSignUp() {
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
        newUserCallbackURL: callbackURL,
        requestSignUp: true,
      });

      if (error) {
        const message =
          error.message ||
          "We couldn't start Google sign-up. Please try again.";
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
    <AuthShell size="lg">
      <AuthHeader
        title="Create your account"
        description="Join KrishiHaat as a buyer or register your farm or farmer group."
      />

      <CardContent className="px-5 py-6 sm:px-8">
        <form
          noValidate
          onSubmit={handleSubmit}
          className="space-y-5"
          aria-busy={isBusy}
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

          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
            <div>
              <label htmlFor="name" className={labelClass}>
                Full name
              </label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    clearError("name");
                  }}
                  disabled={isBusy}
                  placeholder="e.g. Ayesha Rahman"
                  aria-invalid={Boolean(errors.name) || undefined}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  className={fieldClass}
                />
              </div>
              <FieldError id="name-error" message={errors.name} />
            </div>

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
                  disabled={isBusy}
                  placeholder="you@example.com"
                  aria-invalid={Boolean(errors.email) || undefined}
                  aria-describedby={errors.email ? "email-error" : undefined}
                  className={fieldClass}
                />
              </div>
              <FieldError id="email-error" message={errors.email} />
            </div>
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
                autoComplete="new-password"
                required
                minLength={6}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  clearError("password");
                }}
                disabled={isBusy}
                placeholder="Create a password"
                aria-invalid={Boolean(errors.password) || undefined}
                aria-describedby={
                  errors.password
                    ? "password-hint password-error"
                    : "password-hint"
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
            <PasswordChecklist password={password} />
            <FieldError id="password-error" message={errors.password} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 sm:gap-5">
            <div>
              <label htmlFor="phone" className={labelClass}>
                Phone number
              </label>
              <div className="relative">
                <PhoneIcon className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  value={phone}
                  onChange={(event) => {
                    setPhone(event.target.value);
                    clearError("phone");
                  }}
                  disabled={isBusy}
                  placeholder="e.g. 01712345678"
                  aria-invalid={Boolean(errors.phone) || undefined}
                  aria-describedby={errors.phone ? "phone-error" : undefined}
                  className={fieldClass}
                />
              </div>
              <FieldError id="phone-error" message={errors.phone} />
            </div>

            <div>
              <label htmlFor="district" className={labelClass}>
                District
              </label>
              <div className="relative">
                <MapPinIcon className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
                <select
                  id="district"
                  name="district"
                  required
                  value={district}
                  onChange={(event) => {
                    setDistrict(event.target.value);
                    clearError("district");
                  }}
                  disabled={isBusy}
                  aria-invalid={Boolean(errors.district) || undefined}
                  aria-describedby={errors.district ? "district-error" : undefined}
                  className={selectClass}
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
                <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
              </div>
              <FieldError id="district-error" message={errors.district} />
            </div>
          </div>

          <fieldset
            aria-describedby={
              errors.accountType ? "accountType-error" : undefined
            }
          >
            <legend className="text-sm font-semibold text-foreground">
              Account type
            </legend>
            <div className="mt-2.5 grid gap-3 sm:grid-cols-2">
              {accountTypeOptions.map((option) => {
                const selected = accountType === option.value;

                return (
                  <label
                    key={option.value}
                    htmlFor={`accountType-${option.value}`}
                    className={cn(
                      "group relative flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-all duration-200 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background",
                      selected
                        ? "border-primary/60 bg-secondary/75 shadow-xs ring-1 ring-primary/15"
                        : "border-border/80 bg-background/80 hover:border-primary/25 hover:bg-muted/60",
                      isBusy && "cursor-not-allowed opacity-60"
                    )}
                  >
                    <input
                      id={`accountType-${option.value}`}
                      type="radio"
                      name="accountType"
                      value={option.value}
                      checked={selected}
                      onChange={() => {
                        setAccountType(option.value);
                        clearError("accountType");
                        if (option.value === "user") {
                          clearError("farmName");
                        }
                      }}
                      disabled={isBusy}
                      className="sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={cn(
                        "flex size-9 shrink-0 items-center justify-center rounded-lg border transition-colors",
                        selected
                          ? "border-primary/20 bg-card text-primary shadow-xs"
                          : "border-border/80 bg-muted/60 text-muted-foreground group-hover:text-primary"
                      )}
                    >
                      {option.value === "user" ? (
                        <BasketIcon className="size-4" />
                      ) : (
                        <SproutIcon className="size-4" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-start justify-between gap-2">
                        <span className="text-sm leading-5 font-semibold text-foreground">
                          {option.label}
                        </span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border transition-colors",
                            selected
                              ? "border-primary bg-primary text-primary-foreground"
                              : "border-border bg-card"
                          )}
                        >
                          {selected ? (
                            <CheckIcon className="size-2.5" />
                          ) : null}
                        </span>
                      </span>
                      <span className="mt-1 block text-xs leading-4 text-muted-foreground">
                        {option.description}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
            <FieldError id="accountType-error" message={errors.accountType} />
          </fieldset>

          {accountType === "operator" ? (
            <div>
              <label htmlFor="farmName" className={labelClass}>
                Farm or group name
              </label>
              <div className="relative">
                <SproutIcon className="pointer-events-none absolute top-1/2 left-3.5 z-10 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="farmName"
                  name="farmName"
                  type="text"
                  autoComplete="organization"
                  required
                  value={farmName}
                  onChange={(event) => {
                    setFarmName(event.target.value);
                    clearError("farmName");
                  }}
                  disabled={isBusy}
                  placeholder="e.g. Sundarban Organic Farmers Group"
                  aria-invalid={Boolean(errors.farmName) || undefined}
                  aria-describedby={
                    errors.farmName ? "farmName-error" : "farmName-hint"
                  }
                  className={fieldClass}
                />
              </div>
              <p
                id="farmName-hint"
                className="mt-1.5 text-xs leading-5 text-muted-foreground"
              >
                New operator accounts require admin verification before batches
                can be posted.
              </p>
              <FieldError id="farmName-error" message={errors.farmName} />
            </div>
          ) : null}

          <Button
            type="submit"
            size="lg"
            disabled={isBusy}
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
                Creating account...
              </>
            ) : (
              "Create account"
            )}
          </Button>

          <div className="flex items-center gap-2.5" aria-hidden="true">
            <span className="h-px flex-1 bg-border/80" />
            <span className="text-[0.65rem] font-semibold tracking-[0.18em] text-muted-foreground uppercase">
              or
            </span>
            <span className="h-px flex-1 bg-border/80" />
          </div>

          <div className="space-y-2.5">
            <Button
              type="button"
              variant="outline"
              size="lg"
              disabled={isBusy}
              onClick={() => void handleGoogleSignUp()}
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
            <p className="text-center text-xs leading-5 text-muted-foreground">
              Google sign-up creates a buyer account. Use email sign-up to
              register as an operator.
            </p>
          </div>
        </form>
      </CardContent>

      <CardFooter className="justify-center border-t border-border/70 bg-muted/35 px-5 py-4 text-sm text-muted-foreground">
        <span>
          Already have an account?{" "}
          <Link
            href={signInHref}
            className={cn(
              "font-semibold text-primary underline-offset-4 hover:text-primary/80 hover:underline",
              focusRing
            )}
          >
            Login
          </Link>
        </span>
      </CardFooter>
    </AuthShell>
  );
}
