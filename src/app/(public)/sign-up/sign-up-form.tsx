"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { cn } from "cn";
import { toast } from "sonner";
import { AuthLoadingScreen } from "@/components/auth/auth-loading";
import { GoogleIcon } from "@/components/auth/google-icon";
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
    <p id={id} className="mt-1.5 text-sm text-destructive">
      {message}
    </p>
  );
}

export function SignUpForm({ redirectTo = "" }: SignUpFormProps) {
  const router = useRouter();
  const { user, isPending, refetch } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("user");
  const [farmName, setFarmName] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  const signInHref = buildSignInPath(redirectTo);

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
    <main className="bg-background">
      <div className="mx-auto flex w-full max-w-(--container-page) justify-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <Card className="w-full max-w-xl gap-0 rounded-2xl border border-border/80 bg-card p-0 shadow-sm ring-0">
          <CardHeader className="items-center justify-items-center gap-2 border-b border-border px-6 py-6 text-center sm:px-8">
            <div className="mb-2 flex items-center justify-center gap-2.5">
              <BrandMark />
              <span className="font-heading text-2xl leading-none font-semibold tracking-tight text-foreground">
                KrishiHaat
              </span>
            </div>
            <CardTitle className="font-heading text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
              Create your account
            </CardTitle>
            <CardDescription className="text-sm leading-6 text-muted-foreground">
              Join KrishiHaat as a buyer or register your farm or farmer group.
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
                  htmlFor="name"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Full name
                </label>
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
                  disabled={isSubmitting || isGoogleLoading}
                  placeholder="e.g. Ayesha Rahman"
                  aria-invalid={Boolean(errors.name) || undefined}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  className="h-10 px-3"
                />
                <FieldError id="name-error" message={errors.name} />
              </div>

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
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(event) => {
                    setPassword(event.target.value);
                    clearError("password");
                  }}
                  disabled={isSubmitting || isGoogleLoading}
                  placeholder="Create a password"
                  aria-invalid={Boolean(errors.password) || undefined}
                  aria-describedby={
                    errors.password ? "password-error" : "password-hint"
                  }
                  className="h-10 px-3"
                />
                <p
                  id="password-hint"
                  className="mt-1.5 text-xs leading-5 text-muted-foreground"
                >
                  At least 6 characters, including uppercase and lowercase
                  letters.
                </p>
                <FieldError id="password-error" message={errors.password} />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="phone"
                    className="mb-1.5 block text-sm font-semibold text-foreground"
                  >
                    Phone number
                  </label>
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
                    disabled={isSubmitting || isGoogleLoading}
                    placeholder="e.g. 01712345678"
                    aria-invalid={Boolean(errors.phone) || undefined}
                    aria-describedby={errors.phone ? "phone-error" : undefined}
                    className="h-10 px-3"
                  />
                  <FieldError id="phone-error" message={errors.phone} />
                </div>

                <div>
                  <label
                    htmlFor="district"
                    className="mb-1.5 block text-sm font-semibold text-foreground"
                  >
                    District
                  </label>
                  <select
                    id="district"
                    name="district"
                    required
                    value={district}
                    onChange={(event) => {
                      setDistrict(event.target.value);
                      clearError("district");
                    }}
                    disabled={isSubmitting || isGoogleLoading}
                    aria-invalid={Boolean(errors.district) || undefined}
                    aria-describedby={
                      errors.district ? "district-error" : undefined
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
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  {accountTypeOptions.map((option) => {
                    const selected = accountType === option.value;

                    return (
                      <label
                        key={option.value}
                        htmlFor={`accountType-${option.value}`}
                        className={cn(
                          "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background",
                          selected
                            ? "border-primary bg-secondary"
                            : "border-border bg-background hover:bg-muted",
                          isSubmitting && "cursor-not-allowed opacity-60"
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
                          disabled={isSubmitting || isGoogleLoading}
                          className="mt-1 size-4 shrink-0 accent-primary"
                        />
                        <span>
                          <span className="block text-sm font-semibold text-foreground">
                            {option.label}
                          </span>
                          <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
                            {option.description}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
                <FieldError
                  id="accountType-error"
                  message={errors.accountType}
                />
              </fieldset>

              {accountType === "operator" ? (
                <div>
                  <label
                    htmlFor="farmName"
                    className="mb-1.5 block text-sm font-semibold text-foreground"
                  >
                    Farm or group name
                  </label>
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
                    disabled={isSubmitting || isGoogleLoading}
                    placeholder="e.g. Sundarban Organic Farmers Group"
                    aria-invalid={Boolean(errors.farmName) || undefined}
                    aria-describedby={
                      errors.farmName ? "farmName-error" : "farmName-hint"
                    }
                    className="h-10 px-3"
                  />
                  <p
                    id="farmName-hint"
                    className="mt-1.5 text-xs leading-5 text-muted-foreground"
                  >
                    New operator accounts require admin verification before
                    batches can be posted.
                  </p>
                  <FieldError id="farmName-error" message={errors.farmName} />
                </div>
              ) : null}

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
                    Creating account...
                  </>
                ) : (
                  "Create account"
                )}
              </Button>

              <div className="flex items-center gap-3" aria-hidden="true">
                <span className="h-px flex-1 bg-border" />
                <span className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                  or
                </span>
                <span className="h-px flex-1 bg-border" />
              </div>

              <div className="space-y-3">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  disabled={isSubmitting || isGoogleLoading}
                  onClick={() => void handleGoogleSignUp()}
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
                <p className="text-center text-xs leading-5 text-muted-foreground">
                  Google sign-up creates a buyer account. Use email sign-up to
                  register as an operator.
                </p>
              </div>
            </form>
          </CardContent>

          <CardFooter className="justify-center border-t border-border bg-muted/50 px-6 py-4 text-sm text-muted-foreground">
            <span>
              Already have an account?{" "}
              <Link
                href={signInHref}
                className={cn(
                  "font-semibold text-primary underline-offset-4 hover:underline",
                  focusRing
                )}
              >
                Sign in
              </Link>
            </span>
          </CardFooter>
        </Card>
      </div>
    </main>
  );
}
