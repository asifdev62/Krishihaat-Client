"use client";

import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { cn } from "cn";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ApiClientError } from "@/lib/api-client";
import { buildSignInPath } from "@/lib/auth-roles";
import { formatKg, type Batch } from "@/lib/batches";
import type { CropOption } from "@/lib/crops-api";
import { DISTRICT_GROUPS } from "@/lib/districts";
import {
  BATCH_FORM_FIELDS,
  INITIAL_BATCH_FORM_VALUES,
  toBatchFormValues,
  toCreateBatchPayload,
  toUpdateBatchPayload,
  validateBatchForm,
  type BatchFormErrors,
  type BatchFormField,
  type BatchFormValues,
} from "@/lib/operator-batches";
import { createBatch, updateBatch } from "@/lib/operator-batches-api";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const FIELD_IDS: Record<BatchFormField, string> = {
  cropId: "batch-crop",
  title: "batch-title",
  description: "batch-description",
  image: "batch-image",
  district: "batch-district",
  harvestDate: "batch-harvest-date",
  totalKg: "batch-total-kg",
  pricePerKg: "batch-price-per-kg",
  minOrderKg: "batch-min-order-kg",
  deliveryCharge: "batch-delivery-charge",
};

const selectClassName =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/20";

const textAreaClassName =
  "w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/20";

const readOnlyClassName =
  "h-10 cursor-default bg-muted/50 px-3 text-muted-foreground focus-visible:border-input focus-visible:ring-0";

type BatchFormProps = {
  crops: CropOption[];
  onReloadCrops?: () => void;
  mode?: "create" | "edit";
  initialBatch?: Batch;
  onEditSuccess?: (batch: Batch) => void;
  onCancel?: () => void;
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

function mapBatchApiErrorToField(message: string): BatchFormField | null {
  const normalized = message.toLowerCase();

  if (normalized.includes("description")) {
    return "description";
  }

  if (normalized.includes("title")) {
    return "title";
  }

  if (normalized.includes("image")) {
    return "image";
  }

  if (normalized.includes("district")) {
    return "district";
  }

  if (normalized.includes("harvest") || normalized.includes("date")) {
    return "harvestDate";
  }

  if (
    normalized.includes("minimum") ||
    normalized.includes("min order") ||
    normalized.includes("minorder")
  ) {
    return "minOrderKg";
  }

  if (normalized.includes("crop")) {
    return "cropId";
  }

  if (normalized.includes("total")) {
    return "totalKg";
  }

  if (normalized.includes("price")) {
    return "pricePerKg";
  }

  if (normalized.includes("delivery")) {
    return "deliveryCharge";
  }

  return null;
}

export function BatchForm({
  crops,
  onReloadCrops,
  mode = "create",
  initialBatch,
  onEditSuccess,
  onCancel,
}: BatchFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user, refetch } = useAuth();
  const submittingRef = useRef(false);
  const isEdit = mode === "edit" && Boolean(initialBatch);

  const [initialValues] = useState<BatchFormValues>(() =>
    isEdit && initialBatch
      ? toBatchFormValues(initialBatch)
      : { ...INITIAL_BATCH_FORM_VALUES }
  );
  const [values, setValues] = useState<BatchFormValues>(() => ({
    ...initialValues,
  }));
  const [errors, setErrors] = useState<BatchFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedCrop = crops.find((crop) => crop._id === values.cropId);
  const soldKg =
    isEdit && initialBatch
      ? Math.max(0, initialBatch.totalKg - initialBatch.availableKg)
      : 0;

  function updateField(field: BatchFormField, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }));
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

  function showFieldError(field: BatchFormField, message: string) {
    setErrors((previous) => ({ ...previous, [field]: message }));
    setFormError(message);
    toast.error(message);
    document.getElementById(FIELD_IDS[field])?.focus();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current) {
      return;
    }

    setFormError(null);

    const nextErrors = validateBatchForm(
      values,
      isEdit
        ? {
            minimumTotalKg: soldKg,
            allowPastHarvestDate:
              values.harvestDate.trim() === initialValues.harvestDate.trim(),
          }
        : undefined
    );
    setErrors(nextErrors);

    const firstInvalidField = BATCH_FORM_FIELDS.find(
      (field) => nextErrors[field]
    );

    if (firstInvalidField) {
      toast.error("Please fix the highlighted batch details.");
      document.getElementById(FIELD_IDS[firstInvalidField])?.focus();
      return;
    }

    if (!isEdit) {
      const selectedCropIsActive = crops.some(
        (crop) => crop._id === values.cropId.trim()
      );

      if (!selectedCropIsActive) {
        showFieldError("cropId", "Select an active crop from the list.");
        return;
      }
    }

    submittingRef.current = true;
    setIsSubmitting(true);

    try {
      // Operator identity and farm details are never sent from the client.
      // The backend resolves them from the authenticated operator account.
      const batch =
        isEdit && initialBatch
          ? await updateBatch(initialBatch._id, toUpdateBatchPayload(values))
          : await createBatch(toCreateBatchPayload(values));

      if (isEdit) {
        toast.success(`"${batch.title}" was updated successfully.`);
        onEditSuccess?.(batch);
      } else {
        toast.success(
          `"${batch.title}" was created and is now open for pre-orders.`
        );
        router.push("/dashboard/operator/my-batches");
        router.refresh();
      }
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.status === 401) {
          const message = isEdit
            ? "Your session has expired. Please sign in again to update this batch."
            : "Your session has expired. Please sign in again to create a batch.";
          setFormError(message);
          toast.error(message);
          router.replace(
            buildSignInPath(
              pathname ||
                (isEdit
                  ? "/dashboard/operator/my-batches"
                  : "/dashboard/operator/add-batch")
            )
          );
          return;
        }

        if (error.status === 403) {
          const message =
            "Only verified operators can manage harvest batches. Please check your account verification status.";
          setFormError(message);
          toast.error(message);
          void refetch();
          return;
        }

        if (error.status === 404) {
          if (isEdit) {
            const message =
              "This batch could not be found. It may have already been deleted.";
            setFormError(message);
            toast.error(message);
            return;
          }

          const message =
            "The selected crop could not be found. Refresh the active crop list and choose another crop.";
          setErrors((previous) => ({ ...previous, cropId: message }));
          setFormError(message);
          toast.error(message);
          return;
        }

        if (error.status === 409) {
          const message =
            error.message || "Only open batches can be updated.";
          setFormError(message);
          toast.error(message);
          return;
        }

        if (error.status === 400) {
          const message =
            error.message ||
            "Please check the batch details and try again.";
          const field = mapBatchApiErrorToField(message);

          if (field) {
            setErrors((previous) => ({ ...previous, [field]: message }));
          }

          setFormError(message);
          toast.error(message);
          return;
        }

        const fallbackMessage =
          error.status === 0
            ? "We couldn't reach the server. Please check your connection and try again."
            : isEdit
              ? "We couldn't update the batch right now. Please try again in a moment."
              : "We couldn't create the batch right now. Please try again in a moment.";
        setFormError(fallbackMessage);
        toast.error(fallbackMessage);
        return;
      }

      const message =
        error instanceof Error && error.message
          ? error.message
          : isEdit
            ? "We couldn't update the batch right now. Please try again."
            : "We couldn't create the batch right now. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={isSubmitting}
      className="space-y-6"
    >
      {formError ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm leading-6 text-destructive"
        >
          {formError}
        </div>
      ) : null}

      <section
        aria-labelledby="operator-details-heading"
        className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
      >
        <h2
          id="operator-details-heading"
          className="font-heading text-lg font-semibold tracking-tight text-primary"
        >
          Operator details
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          These details come from your authenticated operator account and cannot
          be edited here.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="batch-operator-name"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Operator name
            </label>
            <Input
              id="batch-operator-name"
              name="operatorName"
              type="text"
              value={user?.name ?? ""}
              readOnly
              aria-readonly="true"
              className={readOnlyClassName}
            />
          </div>

          <div>
            <label
              htmlFor="batch-operator-email"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Email address
            </label>
            <Input
              id="batch-operator-email"
              name="operatorEmail"
              type="email"
              value={user?.email ?? ""}
              readOnly
              aria-readonly="true"
              className={readOnlyClassName}
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="batch-farm-name"
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Farm / group name
            </label>
            <Input
              id="batch-farm-name"
              name="farmName"
              type="text"
              value={user?.farmName ?? ""}
              readOnly
              aria-readonly="true"
              className={readOnlyClassName}
            />
          </div>
        </div>
      </section>

      <section
        aria-labelledby="batch-details-heading"
        className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6"
      >
        <h2
          id="batch-details-heading"
          className="font-heading text-lg font-semibold tracking-tight text-primary"
        >
          Harvest batch details
        </h2>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          {isEdit
            ? "Update the batch title, pricing, harvest date or delivery terms. Changes apply immediately while the batch is open."
            : "Describe the upcoming harvest, pricing and delivery terms. New batches open immediately after creation."}
        </p>

        <div className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {isEdit ? (
              <div>
                <label
                  htmlFor="batch-crop-readonly"
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Crop
                </label>
                <Input
                  id="batch-crop-readonly"
                  type="text"
                  value={
                    initialBatch
                      ? `${initialBatch.cropName}${
                          initialBatch.category
                            ? ` — ${initialBatch.category}`
                            : ""
                        }`
                      : ""
                  }
                  readOnly
                  aria-readonly="true"
                  className={readOnlyClassName}
                />
                <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                  Crop cannot be changed after the batch is created.
                </p>
              </div>
            ) : (
              <div>
                <label
                  htmlFor={FIELD_IDS.cropId}
                  className="mb-1.5 block text-sm font-semibold text-foreground"
                >
                  Crop
                </label>
                <select
                  id={FIELD_IDS.cropId}
                  name="cropId"
                  required
                  value={values.cropId}
                  onChange={(event) =>
                    updateField("cropId", event.target.value)
                  }
                  disabled={isSubmitting}
                  aria-invalid={Boolean(errors.cropId) || undefined}
                  aria-describedby={
                    errors.cropId ? "batch-crop-error" : "batch-crop-hint"
                  }
                  className={cn(selectClassName, focusRing)}
                >
                  <option value="">Select an active crop</option>
                  {crops.map((crop) => (
                    <option key={crop._id} value={crop._id}>
                      {crop.name}
                      {crop.category ? ` — ${crop.category}` : ""}
                    </option>
                  ))}
                </select>
                <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
                  <p
                    id="batch-crop-hint"
                    className="text-xs leading-5 text-muted-foreground"
                  >
                    {selectedCrop
                      ? `Selected category: ${selectedCrop.category || "Uncategorized"}`
                      : "Only active crops from the KrishiHaat catalogue are listed."}
                  </p>
                  {onReloadCrops ? (
                    <button
                      type="button"
                      onClick={onReloadCrops}
                      disabled={isSubmitting}
                      className={cn(
                        "rounded-sm text-xs font-semibold text-primary underline underline-offset-4 transition-colors hover:text-primary/80 disabled:pointer-events-none disabled:opacity-50",
                        focusRing
                      )}
                    >
                      Refresh active crops
                    </button>
                  ) : null}
                </div>
                <FieldError id="batch-crop-error" message={errors.cropId} />
              </div>
            )}

            <div>
              <label
                htmlFor={FIELD_IDS.district}
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                District
              </label>
              <select
                id={FIELD_IDS.district}
                name="district"
                required
                value={values.district}
                onChange={(event) =>
                  updateField("district", event.target.value)
                }
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.district) || undefined}
                aria-describedby={
                  errors.district ? "batch-district-error" : undefined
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
              <FieldError id="batch-district-error" message={errors.district} />
            </div>
          </div>

          <div>
            <label
              htmlFor={FIELD_IDS.title}
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Batch title
            </label>
            <Input
              id={FIELD_IDS.title}
              name="title"
              type="text"
              required
              maxLength={200}
              autoComplete="off"
              value={values.title}
              onChange={(event) => updateField("title", event.target.value)}
              disabled={isSubmitting}
              placeholder="e.g. Rajshahi Himsagar Mango, early harvest"
              aria-invalid={Boolean(errors.title) || undefined}
              aria-describedby={errors.title ? "batch-title-error" : undefined}
              className="h-10 px-3"
            />
            <FieldError id="batch-title-error" message={errors.title} />
          </div>

          <div>
            <label
              htmlFor={FIELD_IDS.description}
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Description
            </label>
            <textarea
              id={FIELD_IDS.description}
              name="description"
              required
              rows={4}
              maxLength={2000}
              value={values.description}
              onChange={(event) =>
                updateField("description", event.target.value)
              }
              disabled={isSubmitting}
              placeholder="Share details about the farm, produce quality and packing."
              aria-invalid={Boolean(errors.description) || undefined}
              aria-describedby={
                errors.description ? "batch-description-error" : undefined
              }
              className={cn(textAreaClassName, focusRing)}
            />
            <FieldError
              id="batch-description-error"
              message={errors.description}
            />
          </div>

          <div>
            <label
              htmlFor={FIELD_IDS.image}
              className="mb-1.5 block text-sm font-semibold text-foreground"
            >
              Image URL
            </label>
            <Input
              id={FIELD_IDS.image}
              name="image"
              type="url"
              inputMode="url"
              required
              maxLength={2048}
              autoComplete="off"
              value={values.image}
              onChange={(event) => updateField("image", event.target.value)}
              disabled={isSubmitting}
              placeholder="https://example.com/harvest-image.jpg"
              aria-invalid={Boolean(errors.image) || undefined}
              aria-describedby={errors.image ? "batch-image-error" : undefined}
              className="h-10 px-3"
            />
            <FieldError id="batch-image-error" message={errors.image} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor={FIELD_IDS.harvestDate}
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                Harvest date
              </label>
              <Input
                id={FIELD_IDS.harvestDate}
                name="harvestDate"
                type="date"
                required
                value={values.harvestDate}
                onChange={(event) =>
                  updateField("harvestDate", event.target.value)
                }
                disabled={isSubmitting}
                aria-invalid={Boolean(errors.harvestDate) || undefined}
                aria-describedby={
                  errors.harvestDate
                    ? "batch-harvest-date-error"
                    : "batch-harvest-date-hint"
                }
                className="h-10 px-3"
              />
              <p
                id="batch-harvest-date-hint"
                className="mt-1.5 text-xs leading-5 text-muted-foreground"
              >
                {isEdit
                  ? "Choose a future date. Existing past dates can only be kept unchanged."
                  : "Choose a future date. Pre-orders close on the harvest date."}
              </p>
              <FieldError
                id="batch-harvest-date-error"
                message={errors.harvestDate}
              />
            </div>

            <div>
              <label
                htmlFor={FIELD_IDS.totalKg}
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                Total quantity (kg)
              </label>
              <Input
                id={FIELD_IDS.totalKg}
                name="totalKg"
                type="number"
                inputMode="decimal"
                min={isEdit && soldKg > 0 ? soldKg : 0}
                step="any"
                required
                value={values.totalKg}
                onChange={(event) => updateField("totalKg", event.target.value)}
                disabled={isSubmitting}
                placeholder="e.g. 2000"
                aria-invalid={Boolean(errors.totalKg) || undefined}
                aria-describedby={
                  errors.totalKg
                    ? "batch-total-kg-error"
                    : isEdit && soldKg > 0
                      ? "batch-total-kg-hint"
                      : undefined
                }
                className="h-10 px-3"
              />
              {isEdit && soldKg > 0 ? (
                <p
                  id="batch-total-kg-hint"
                  className="mt-1.5 text-xs leading-5 text-muted-foreground"
                >
                  Already sold: {formatKg(soldKg)}. Total quantity cannot be
                  lower than this.
                </p>
              ) : null}
              <FieldError id="batch-total-kg-error" message={errors.totalKg} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor={FIELD_IDS.pricePerKg}
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                Price per kg (BDT)
              </label>
              <Input
                id={FIELD_IDS.pricePerKg}
                name="pricePerKg"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                required
                value={values.pricePerKg}
                onChange={(event) =>
                  updateField("pricePerKg", event.target.value)
                }
                disabled={isSubmitting}
                placeholder="e.g. 120"
                aria-invalid={Boolean(errors.pricePerKg) || undefined}
                aria-describedby={
                  errors.pricePerKg ? "batch-price-per-kg-error" : undefined
                }
                className="h-10 px-3"
              />
              <FieldError
                id="batch-price-per-kg-error"
                message={errors.pricePerKg}
              />
            </div>

            <div>
              <label
                htmlFor={FIELD_IDS.minOrderKg}
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                Minimum order (kg)
              </label>
              <Input
                id={FIELD_IDS.minOrderKg}
                name="minOrderKg"
                type="number"
                inputMode="numeric"
                min="1"
                step="1"
                required
                value={values.minOrderKg}
                onChange={(event) =>
                  updateField("minOrderKg", event.target.value)
                }
                disabled={isSubmitting}
                placeholder="e.g. 5"
                aria-invalid={Boolean(errors.minOrderKg) || undefined}
                aria-describedby={
                  errors.minOrderKg ? "batch-min-order-kg-error" : undefined
                }
                className="h-10 px-3"
              />
              <FieldError
                id="batch-min-order-kg-error"
                message={errors.minOrderKg}
              />
            </div>

            <div>
              <label
                htmlFor={FIELD_IDS.deliveryCharge}
                className="mb-1.5 block text-sm font-semibold text-foreground"
              >
                Delivery charge (BDT)
              </label>
              <Input
                id={FIELD_IDS.deliveryCharge}
                name="deliveryCharge"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                required
                value={values.deliveryCharge}
                onChange={(event) =>
                  updateField("deliveryCharge", event.target.value)
                }
                disabled={isSubmitting}
                placeholder="e.g. 150"
                aria-invalid={Boolean(errors.deliveryCharge) || undefined}
                aria-describedby={
                  errors.deliveryCharge
                    ? "batch-delivery-charge-error"
                    : undefined
                }
                className="h-10 px-3"
              />
              <FieldError
                id="batch-delivery-charge-error"
                message={errors.deliveryCharge}
              />
            </div>
          </div>
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className={cn("h-11 w-full px-5 text-base sm:w-auto", focusRing)}
            >
              {isSubmitting ? (
                <>
                  <span
                    aria-hidden="true"
                    className="size-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground"
                  />
                  {isEdit ? "Saving changes..." : "Creating batch..."}
                </>
              ) : isEdit ? (
                "Save Changes"
              ) : (
                "Create Harvest Batch"
              )}
            </Button>
            {isEdit && onCancel ? (
              <Button
                type="button"
                variant="outline"
                size="lg"
                disabled={isSubmitting}
                onClick={onCancel}
                className={cn("h-11 w-full px-5 text-base sm:w-auto", focusRing)}
              >
                Cancel
              </Button>
            ) : null}
          </div>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">
            {isEdit
              ? "Changes are only accepted while the batch is open."
              : "The batch will be saved with an open status and its full quantity available for pre-orders."}
          </p>
        </div>
      </section>
    </form>
  );
}
