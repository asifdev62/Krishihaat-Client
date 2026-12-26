"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { cn } from "cn";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiClientError } from "@/lib/api-client";
import { buildSignInPath } from "@/lib/auth-roles";
import {
  formatCurrency,
  formatHarvestDate,
  formatKg,
  formatNumber,
} from "@/lib/batches";
import { DISTRICT_GROUPS, isBangladeshDistrict } from "@/lib/districts";
import {
  calculateOrderSummary,
  parseWholeQuantity,
  validateOrderForm,
  type OrderFormErrors,
  type OrderFormField,
} from "@/lib/order-form";
import { createOrder } from "@/lib/orders-api";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const FIELD_IDS: Record<OrderFormField, string> = {
  phone: "order-phone",
  district: "order-district",
  address: "order-address",
  quantityKg: "order-quantity",
};

const FIELD_ORDER: readonly OrderFormField[] = [
  "phone",
  "district",
  "address",
  "quantityKg",
];

type BatchOrderFormProps = {
  batchId: string;
  pricePerKg: number;
  deliveryCharge: number;
  minOrderKg: number;
  availableKg: number;
  harvestDate: string;
};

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

export function BatchOrderForm({
  batchId,
  pricePerKg,
  deliveryCharge,
  minOrderKg,
  availableKg,
  harvestDate,
}: BatchOrderFormProps) {
  const router = useRouter();
  const { user, refetch } = useAuth();
  const submittingRef = useRef(false);
  const initialDistrict =
    user?.district && isBangladeshDistrict(user.district)
      ? user.district
      : "";

  const [phone, setPhone] = useState(user?.phone ?? "");
  const [district, setDistrict] = useState(initialDistrict);
  const [address, setAddress] = useState(user?.address ?? "");
  const [quantityKg, setQuantityKg] = useState("");
  const [errors, setErrors] = useState<OrderFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const summary = calculateOrderSummary(quantityKg, pricePerKg, deliveryCharge);
  const batchPath = `/batches/${batchId}`;
  const currentQuantity = parseWholeQuantity(quantityKg);
  const minimumWholeKg = Math.max(1, Math.ceil(minOrderKg));
  const maximumWholeKg = Math.max(0, Math.floor(availableKg));
  const canDecreaseQuantity =
    !isSubmitting &&
    currentQuantity !== null &&
    currentQuantity > minimumWholeKg;
  const canIncreaseQuantity =
    !isSubmitting &&
    minimumWholeKg <= maximumWholeKg &&
    (currentQuantity === null || currentQuantity < maximumWholeKg);

  function handleQuantityStep(delta: -1 | 1) {
    if (isSubmitting) {
      return;
    }

    if (currentQuantity === null) {
      setQuantityKg(String(minimumWholeKg));
      clearError("quantityKg");
      return;
    }

    const nextQuantity = currentQuantity + delta;
    if (nextQuantity < minimumWholeKg || nextQuantity > maximumWholeKg) {
      return;
    }

    setQuantityKg(String(nextQuantity));
    clearError("quantityKg");
  }

  function clearError(field: OrderFormField) {
    setErrors((previous) => {
      if (!previous[field]) {
        return previous;
      }

      const next = { ...previous };
      delete next[field];
      return next;
    });
    setFormError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current) {
      return;
    }

    setFormError(null);

    const nextErrors = validateOrderForm(
      { phone, district, address, quantityKg },
      { minOrderKg, availableKg }
    );
    setErrors(nextErrors);

    const firstInvalidField = FIELD_ORDER.find((field) => nextErrors[field]);

    if (firstInvalidField) {
      toast.error("Please fix the highlighted order details.");
      document.getElementById(FIELD_IDS[firstInvalidField])?.focus();
      return;
    }

    const parsedQuantity = Number(quantityKg.trim());

    submittingRef.current = true;
    setIsSubmitting(true);

    let keepLoadingForRedirect = false;

    try {
      // Use the backend's actual checkout field names. Identity, pricing,
      // totalAmount, tranId and payment state are all computed server-side.
      const result = await createOrder({
        batchId,
        quantityKg: parsedQuantity,
        buyerPhone: phone.trim(),
        deliveryAddress: address.trim(),
        deliveryDistrict: district,
      });

      keepLoadingForRedirect = true;
      window.location.assign(result.gatewayPageUrl);
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.status === 401) {
          const message =
            "Your session has expired. Please sign in again to continue your pre-order.";
          setFormError(message);
          toast.error(message);
          router.replace(buildSignInPath(batchPath));
          return;
        }

        if (error.status === 403) {
          const message =
            "Only buyers can place orders. Please use a buyer account to continue.";
          setFormError(message);
          toast.error(message);
          void refetch();
          return;
        }

        if (error.status === 409) {
          const stockConflict = /quantity|stock|available/i.test(
            error.message
          );
          const message = stockConflict
            ? "That quantity is no longer available. We refreshed this harvest's current availability."
            : error.message ||
              "This harvest is not available for that order right now. Availability has been refreshed.";

          if (stockConflict) {
            setErrors({
              quantityKg:
                "Requested quantity is no longer available. Please review the updated availability.",
            });
          }

          setFormError(message);
          toast.error(message);
          router.refresh();
          return;
        }

        if (error.status === 404) {
          const message =
            "This harvest could not be found. It may have been removed.";
          setFormError(message);
          toast.error(message);
          router.refresh();
          return;
        }

        if (error.status === 400) {
          const message =
            error.message ||
            "Please check your order details and try again.";

          if (/quantity/i.test(message)) {
            setErrors({ quantityKg: message });
          } else if (/phone|contact/i.test(message)) {
            setErrors({ phone: message });
          } else if (/district/i.test(message)) {
            setErrors({ district: message });
          } else if (/address/i.test(message)) {
            setErrors({ address: message });
          }

          setFormError(message);
          toast.error(message);
          return;
        }

        const fallbackMessage =
          error.status === 0
            ? "We couldn't reach the server. Please check your connection and try again."
            : "We couldn't start the payment right now. Please try again in a moment.";
        setFormError(fallbackMessage);
        toast.error(fallbackMessage);
        return;
      }

      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't start the payment right now. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      if (!keepLoadingForRedirect) {
        submittingRef.current = false;
        setIsSubmitting(false);
      }
    }
  }

  return (
    <section aria-labelledby="order-form-heading">
      <p className="text-[0.65rem] font-semibold tracking-[0.18em] text-brand-gold uppercase">
        Reserve your share
      </p>
      <h2
        id="order-form-heading"
        className="mt-1 font-heading text-xl leading-snug font-semibold tracking-tight text-primary"
      >
        Pre-order this harvest
      </h2>
      <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
        Reserve kilograms now and complete payment securely with SSLCommerz.
      </p>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-5 space-y-4"
        aria-busy={isSubmitting}
      >
        {formError ? (
          <div
            role="alert"
            className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm leading-6 text-destructive"
          >
            {formError}
          </div>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="order-name"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-muted-foreground uppercase"
            >
              Full name
            </label>
            <Input
              id="order-name"
              name="name"
              type="text"
              value={user?.name ?? ""}
              readOnly
              className="h-11 cursor-default rounded-xl border-border/70 bg-muted/55 px-3 text-muted-foreground focus-visible:border-input focus-visible:ring-0"
            />
          </div>

          <div>
            <label
              htmlFor="order-email"
              className="mb-1.5 block text-xs font-semibold tracking-wide text-muted-foreground uppercase"
            >
              Email address
            </label>
            <Input
              id="order-email"
              name="email"
              type="email"
              value={user?.email ?? ""}
              readOnly
              className="h-11 cursor-default rounded-xl border-border/70 bg-muted/55 px-3 text-muted-foreground focus-visible:border-input focus-visible:ring-0"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="order-phone"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Phone number
            </label>
            <Input
              id="order-phone"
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
              disabled={isSubmitting}
              placeholder="e.g. 01712345678"
              aria-invalid={Boolean(errors.phone) || undefined}
              aria-describedby={errors.phone ? "order-phone-error" : undefined}
              className="h-11 rounded-xl px-3"
            />
            <FieldError id="order-phone-error" message={errors.phone} />
          </div>

          <div>
            <label
              htmlFor="order-district"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Delivery district
            </label>
            <select
              id="order-district"
              name="district"
              required
              value={district}
              onChange={(event) => {
                setDistrict(event.target.value);
                clearError("district");
              }}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors.district) || undefined}
              aria-describedby={
                errors.district ? "order-district-error" : undefined
              }
              className={cn(
                "h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/20",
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
            <FieldError id="order-district-error" message={errors.district} />
          </div>
        </div>

        <div>
          <label
            htmlFor="order-address"
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Delivery address
          </label>
          <textarea
            id="order-address"
            name="address"
            required
            rows={3}
            maxLength={500}
            value={address}
            onChange={(event) => {
              setAddress(event.target.value);
              clearError("address");
            }}
            disabled={isSubmitting}
            placeholder="House, road, area and landmark"
            aria-invalid={Boolean(errors.address) || undefined}
            aria-describedby={
              errors.address ? "order-address-error" : undefined
            }
            className={cn(
              "w-full resize-y rounded-xl border border-input bg-background px-3 py-2.5 text-sm text-foreground shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/20",
              focusRing
            )}
          />
          <FieldError id="order-address-error" message={errors.address} />
        </div>

        <div>
          <label
            htmlFor="order-quantity"
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Quantity (kg)
          </label>
          <div className="flex items-stretch gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Decrease quantity by 1 kg"
              onClick={() => handleQuantityStep(-1)}
              disabled={!canDecreaseQuantity}
              className={cn(
                "h-11 w-11 shrink-0 rounded-xl text-lg font-semibold",
                focusRing
              )}
            >
              −
            </Button>
            <Input
              id="order-quantity"
              name="quantityKg"
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              autoComplete="off"
              required
              value={quantityKg}
              onChange={(event) => {
                setQuantityKg(event.target.value);
                clearError("quantityKg");
              }}
              disabled={isSubmitting}
              placeholder={`e.g. ${formatNumber(minOrderKg)}`}
              aria-invalid={Boolean(errors.quantityKg) || undefined}
              aria-describedby={
                errors.quantityKg ? "order-quantity-error" : "order-quantity-hint"
              }
              className="h-11 min-w-0 flex-1 rounded-xl px-3 text-center text-base font-semibold"
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Increase quantity by 1 kg"
              onClick={() => handleQuantityStep(1)}
              disabled={!canIncreaseQuantity}
              className={cn(
                "h-11 w-11 shrink-0 rounded-xl text-lg font-semibold",
                focusRing
              )}
            >
              +
            </Button>
          </div>
          <p
            id="order-quantity-hint"
            className="mt-1.5 text-xs leading-5 text-muted-foreground"
          >
            Minimum {formatKg(minOrderKg)} · Up to {formatKg(availableKg)}{" "}
            available
          </p>
          <FieldError id="order-quantity-error" message={errors.quantityKg} />
        </div>

        <div className="rounded-2xl border border-primary/15 bg-[linear-gradient(135deg,rgba(228,236,227,0.55)_0%,rgba(255,253,247,0.92)_62%,rgba(243,233,210,0.5)_100%)] p-4">
          <h3 className="text-[0.65rem] font-semibold tracking-[0.16em] text-primary/75 uppercase">
            Order summary
          </h3>
          <dl className="mt-3 space-y-2.5 text-sm">
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">
                {formatKg(summary.quantityKg)} ×{" "}
                {formatCurrency(pricePerKg)}
              </dt>
              <dd className="font-semibold text-foreground">
                {formatCurrency(summary.subtotal)}
              </dd>
            </div>
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">Delivery charge</dt>
              <dd className="font-semibold text-foreground">
                {formatCurrency(summary.deliveryCharge)}
              </dd>
            </div>
            {harvestDate ? (
              <div className="flex items-baseline justify-between gap-3">
                <dt className="text-muted-foreground">Harvest date</dt>
                <dd className="font-medium text-foreground">
                  {formatHarvestDate(harvestDate)}
                </dd>
              </div>
            ) : null}
            <div className="flex items-baseline justify-between gap-3">
              <dt className="text-muted-foreground">Delivery district</dt>
              <dd className="font-medium text-foreground">
                {district || "Select above"}
              </dd>
            </div>
            <div
              aria-live="polite"
              className="flex items-baseline justify-between gap-3 border-t border-primary/10 pt-3"
            >
              <dt className="font-semibold text-foreground">Total</dt>
              <dd className="font-heading text-2xl leading-none font-semibold text-primary">
                {formatCurrency(summary.total)}
              </dd>
            </div>
          </dl>
        </div>

        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className={cn(
            "h-12 w-full rounded-xl px-5 text-base font-semibold shadow-lg shadow-primary/20",
            focusRing
          )}
        >
          {isSubmitting ? (
            <>
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground"
              />
              Starting secure payment...
            </>
          ) : (
            "Proceed to Secure Payment"
          )}
        </Button>

        <p className="text-center text-xs leading-5 text-muted-foreground">
          Final amount and delivery details are verified by KrishiHaat before
          payment.
        </p>
      </form>
    </section>
  );
}
