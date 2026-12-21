"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { cn } from "cn";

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
import { signUp } from "@/lib/auth-client";

type AccountType = "user" | "operator";

type FormValues = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  accountType: AccountType;
};

type FieldErrors = Partial<Record<keyof FormValues, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const accountTypeOptions: ReadonlyArray<{
  value: AccountType;
  label: string;
  description: string;
}> = [
  {
    value: "user",
    label: "Buyer (user)",
    description: "Pre-order harvests directly from farmers.",
  },
  {
    value: "operator",
    label: "Operator",
    description: "Register to manage harvest listings in a later step.",
  },
];

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function validate(values: FormValues): FieldErrors {
  const errors: FieldErrors = {};
  const trimmedName = values.name.trim();
  const trimmedEmail = values.email.trim();

  if (!trimmedName) {
    errors.name = "Name is required.";
  }

  if (!trimmedEmail) {
    errors.email = "Email is required.";
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = "Enter a valid email address.";
  }

  if (!values.password) {
    errors.password = "Password is required.";
  } else if (values.password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }

  if (!values.confirmPassword) {
    errors.confirmPassword = "Please confirm your password.";
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = "Passwords do not match.";
  }

  if (values.accountType !== "user" && values.accountType !== "operator") {
    errors.accountType = "Choose a valid account type.";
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

export function SignUpForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accountType, setAccountType] = useState<AccountType>("user");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdAccountType, setCreatedAccountType] =
    useState<AccountType | null>(null);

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

    const values: FormValues = {
      name,
      email,
      password,
      confirmPassword,
      accountType,
    };
    const nextErrors = validate(values);
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const signUpPayload = {
        name: name.trim(),
        email: email.trim(),
        password,
        accountType,
      };
      const { error } = await signUp.email(signUpPayload);

      if (error) {
        setFormError(
          error.message ||
            "We couldn't create your account. Please check your details and try again."
        );
        return;
      }

      setCreatedAccountType(accountType);
      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setAccountType("user");
    } catch {
      setFormError(
        "We couldn't reach the authentication service. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="bg-background">
      <div className="mx-auto flex w-full max-w-(--container-page) justify-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        {createdAccountType ? (
          <Card
            role="status"
            className="w-full max-w-lg gap-0 rounded-2xl border border-border/80 bg-card p-0 shadow-sm ring-0"
          >
            <CardHeader className="items-center justify-items-center gap-2 border-b border-border px-6 py-6 text-center sm:px-8">
              <span
                aria-hidden="true"
                className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary ring-1 ring-primary/10"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="size-5"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
              </span>
              <CardTitle className="font-heading text-2xl font-semibold tracking-tight text-primary sm:text-3xl">
                Account created
              </CardTitle>
              <CardDescription className="text-sm leading-6 text-muted-foreground">
                Your KrishiHaat account has been created successfully.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-6 py-6 sm:px-8">
              {createdAccountType === "operator" ? (
                <p className="rounded-xl border border-border bg-muted/50 p-4 text-sm leading-6 text-muted-foreground">
                  You selected the operator account type. Operator access is
                  not enabled yet; the role will need to be assigned securely
                  in a later step before you can manage harvest listings.
                </p>
              ) : (
                <p className="text-sm leading-6 text-muted-foreground">
                  You can now use your account to pre-order fresh harvests.
                </p>
              )}
            </CardContent>
            <CardFooter className="justify-center border-t border-border bg-muted/50 px-6 py-4">
              <Link
                href="/"
                className={cn(
                  "inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary px-5 text-base font-medium text-primary-foreground transition-colors hover:bg-primary/80",
                  focusRing
                )}
              >
                Continue to home
              </Link>
            </CardFooter>
          </Card>
        ) : (
          <Card className="w-full max-w-lg gap-0 rounded-2xl border border-border/80 bg-card p-0 shadow-sm ring-0">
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
                Enter your details below. All fields are required.
              </CardDescription>
            </CardHeader>

            <CardContent className="px-6 py-6 sm:px-8">
              <form
                noValidate
                onSubmit={handleSubmit}
                className="space-y-5"
                aria-busy={isSubmitting}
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
                    disabled={isSubmitting}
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
                    disabled={isSubmitting}
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email) || undefined}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    className="h-10 px-3"
                  />
                  <FieldError id="email-error" message={errors.email} />
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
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
                      minLength={8}
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        clearError("password");
                        clearError("confirmPassword");
                      }}
                      disabled={isSubmitting}
                      placeholder="At least 8 characters"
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
                      Use at least 8 characters.
                    </p>
                    <FieldError
                      id="password-error"
                      message={errors.password}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="mb-1.5 block text-sm font-semibold text-foreground"
                    >
                      Confirm password
                    </label>
                    <Input
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      autoComplete="new-password"
                      required
                      value={confirmPassword}
                      onChange={(event) => {
                        setConfirmPassword(event.target.value);
                        clearError("confirmPassword");
                      }}
                      disabled={isSubmitting}
                      placeholder="Re-enter password"
                      aria-invalid={
                        Boolean(errors.confirmPassword) || undefined
                      }
                      aria-describedby={
                        errors.confirmPassword
                          ? "confirmPassword-error"
                          : undefined
                      }
                      className="h-10 px-3"
                    />
                    <FieldError
                      id="confirmPassword-error"
                      message={errors.confirmPassword}
                    />
                  </div>
                </div>

                <fieldset
                  aria-describedby={
                    errors.accountType
                      ? "accountType-error accountType-hint"
                      : "accountType-hint"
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
                            }}
                            disabled={isSubmitting}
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
                  <p
                    id="accountType-hint"
                    className="mt-2 text-xs leading-5 text-muted-foreground"
                  >
                    Operator access is not enabled automatically; it will be
                    assigned securely in a later step.
                  </p>
                  <FieldError
                    id="accountType-error"
                    message={errors.accountType}
                  />
                </fieldset>

                <Button
                  type="submit"
                  size="lg"
                  disabled={isSubmitting}
                  className={cn(
                    "h-11 w-full px-5 text-base",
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
              </form>
            </CardContent>

            <CardFooter className="justify-center border-t border-border bg-muted/50 px-6 py-4 text-sm text-muted-foreground">
              <span>
                Already have an account?{" "}
                <Link
                  href="/sign-in"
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
        )}
      </div>
    </main>
  );
}
