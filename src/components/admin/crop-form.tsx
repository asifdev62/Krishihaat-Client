"use client";

import { usePathname, useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { cn } from "cn";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createCrop, updateCrop } from "@/lib/crops-api";
import { ApiClientError } from "@/lib/api-client";
import {
  ADMIN_CROP_FORM_FIELDS,
  INITIAL_ADMIN_CROP_FORM_VALUES,
  mapAdminActionError,
  toAdminCropFormValues,
  toCreateCropPayload,
  toUpdateCropPayload,
  validateAdminCropForm,
  type AdminCrop,
  type AdminCropFormErrors,
  type AdminCropFormField,
  type AdminCropFormValues,
} from "@/lib/admin-dashboard";
import { buildSignInPath } from "@/lib/auth-roles";
import { CROP_CATEGORIES } from "@/lib/batches";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const FIELD_IDS: Record<AdminCropFormField, string> = {
  name: "admin-crop-name",
  category: "admin-crop-category",
  season: "admin-crop-season",
  image: "admin-crop-image",
  description: "admin-crop-description",
};

const selectClassName =
  "h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground shadow-xs transition-colors outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/20";

const textAreaClassName =
  "w-full resize-y rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60 aria-invalid:border-destructive aria-invalid:ring-destructive/20";

type CropFormProps = {
  crop: AdminCrop | null;
  onCancel: () => void;
  onSaved: (crop: AdminCrop) => void;
  onSubmittingChange?: (isSubmitting: boolean) => void;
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

function mapValidationApiErrorToFields(
  message: string
): AdminCropFormField[] {
  const normalized = message.toLowerCase();
  const fields: AdminCropFormField[] = [];

  if (normalized.includes("name")) fields.push("name");
  if (normalized.includes("category")) fields.push("category");
  if (normalized.includes("season")) fields.push("season");
  if (normalized.includes("image")) fields.push("image");
  if (normalized.includes("description")) fields.push("description");

  return fields;
}

export function CropForm({
  crop,
  onCancel,
  onSaved,
  onSubmittingChange,
}: CropFormProps) {
  const router = useRouter();
  const pathname = usePathname();
  const submittingRef = useRef(false);
  const isEdit = crop !== null;

  const [values, setValues] = useState<AdminCropFormValues>(() =>
    crop
      ? toAdminCropFormValues(crop)
      : { ...INITIAL_ADMIN_CROP_FORM_VALUES }
  );
  const [errors, setErrors] = useState<AdminCropFormErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field: AdminCropFormField, value: string) {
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

  function updateSubmitting(nextValue: boolean) {
    setIsSubmitting(nextValue);
    onSubmittingChange?.(nextValue);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (submittingRef.current) {
      return;
    }

    setFormError(null);

    const nextErrors = validateAdminCropForm(values);
    setErrors(nextErrors);

    const firstInvalidField = ADMIN_CROP_FORM_FIELDS.find(
      (field) => nextErrors[field]
    );

    if (firstInvalidField) {
      toast.error("Please fix the highlighted crop details.");
      document.getElementById(FIELD_IDS[firstInvalidField])?.focus();
      return;
    }

    submittingRef.current = true;
    updateSubmitting(true);

    try {
      const savedCrop = crop
        ? await updateCrop(crop._id, toUpdateCropPayload(values))
        : await createCrop(toCreateCropPayload(values));

      toast.success(
        crop
          ? `"${savedCrop.name}" was updated.`
          : `"${savedCrop.name}" was added to the crop catalogue.`
      );
      onSaved(savedCrop);
    } catch (error) {
      if (error instanceof ApiClientError) {
        if (error.status === 401) {
          const mapped = mapAdminActionError(error, "Sign in again.");
          setFormError(mapped.message);
          toast.error(mapped.message, { id: "admin-session-expired" });
          router.replace(buildSignInPath(pathname || "/dashboard/admin/crops"));
          return;
        }

        if (error.status === 409) {
          const message =
            error.message || "A crop with these details already exists.";
          const normalized = message.toLowerCase();
          setErrors((previous) => ({
            ...previous,
            ...(normalized.includes("name") ? { name: message } : {}),
          }));
          setFormError(message);
          toast.error(message);
          return;
        }

        if (error.status === 400) {
          const message =
            error.message || "Please check the crop details and try again.";
          const fields = mapValidationApiErrorToFields(message);
          if (fields.length > 0) {
            setErrors((previous) => {
              const next = { ...previous };
              for (const field of fields) {
                next[field] = message;
              }
              return next;
            });
          }
          setFormError(message);
          toast.error(message);
          return;
        }

        const mapped = mapAdminActionError(
          error,
          "We couldn't save this crop right now. Please try again."
        );
        setFormError(mapped.message);
        toast.error(mapped.message);
        return;
      }

      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't save this crop right now. Please try again.";
      setFormError(message);
      toast.error(message);
    } finally {
      submittingRef.current = false;
      updateSubmitting(false);
    }
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-busy={isSubmitting}
      className="space-y-5"
    >
      {formError ? (
        <div
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm leading-6 text-destructive"
        >
          {formError}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor={FIELD_IDS.name}
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Crop name
          </label>
          <Input
            id={FIELD_IDS.name}
            name="name"
            type="text"
            required
            maxLength={150}
            autoComplete="off"
            value={values.name}
            onChange={(event) => updateField("name", event.target.value)}
            disabled={isSubmitting}
            placeholder="e.g. Himsagar Mango"
            aria-invalid={Boolean(errors.name) || undefined}
            aria-describedby={
              errors.name ? "admin-crop-name-error" : undefined
            }
            className="h-10 px-3"
          />
          <FieldError id="admin-crop-name-error" message={errors.name} />
        </div>

        <div>
          <label
            htmlFor={FIELD_IDS.category}
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Category
          </label>
          <select
            id={FIELD_IDS.category}
            name="category"
            required
            value={values.category}
            onChange={(event) => updateField("category", event.target.value)}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.category) || undefined}
            aria-describedby={
              errors.category ? "admin-crop-category-error" : undefined
            }
            className={cn(selectClassName, focusRing)}
          >
            <option value="">Select a category</option>
            {CROP_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          <FieldError
            id="admin-crop-category-error"
            message={errors.category}
          />
        </div>

        <div>
          <label
            htmlFor={FIELD_IDS.season}
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Season{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </label>
          <Input
            id={FIELD_IDS.season}
            name="season"
            type="text"
            maxLength={100}
            autoComplete="off"
            value={values.season}
            onChange={(event) => updateField("season", event.target.value)}
            disabled={isSubmitting}
            placeholder="e.g. May to July"
            aria-invalid={Boolean(errors.season) || undefined}
            aria-describedby={
              errors.season
                ? "admin-crop-season-error"
                : "admin-crop-season-hint"
            }
            className="h-10 px-3"
          />
          <p
            id="admin-crop-season-hint"
            className="mt-1.5 text-xs leading-5 text-muted-foreground"
          >
            The harvest season as a single string, e.g. May to July.
          </p>
          <FieldError id="admin-crop-season-error" message={errors.season} />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor={FIELD_IDS.image}
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Image URL{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </label>
          <Input
            id={FIELD_IDS.image}
            name="image"
            type="url"
            inputMode="url"
            maxLength={2048}
            autoComplete="off"
            value={values.image}
            onChange={(event) => updateField("image", event.target.value)}
            disabled={isSubmitting}
            placeholder="https://example.com/crop-image.jpg"
            aria-invalid={Boolean(errors.image) || undefined}
            aria-describedby={
              errors.image ? "admin-crop-image-error" : undefined
            }
            className="h-10 px-3"
          />
          <FieldError id="admin-crop-image-error" message={errors.image} />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor={FIELD_IDS.description}
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Description{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </label>
          <textarea
            id={FIELD_IDS.description}
            name="description"
            rows={3}
            maxLength={2000}
            value={values.description}
            onChange={(event) =>
              updateField("description", event.target.value)
            }
            disabled={isSubmitting}
            placeholder="A short description of the crop for buyers and operators."
            aria-invalid={Boolean(errors.description) || undefined}
            aria-describedby={
              errors.description
                ? "admin-crop-description-error"
                : undefined
            }
            className={cn(textAreaClassName, focusRing)}
          />
          <FieldError
            id="admin-crop-description-error"
            message={errors.description}
          />
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={isSubmitting}
          onClick={onCancel}
          className={cn("h-10 px-4 text-sm", focusRing)}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          size="lg"
          disabled={isSubmitting}
          className={cn("h-10 px-4 text-sm", focusRing)}
        >
          {isSubmitting ? (
            <>
              <span
                aria-hidden="true"
                className="size-4 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground"
              />
              {isEdit ? "Saving changes..." : "Adding crop..."}
            </>
          ) : isEdit ? (
            "Save Changes"
          ) : (
            "Add Crop"
          )}
        </Button>
      </div>
    </form>
  );
}
