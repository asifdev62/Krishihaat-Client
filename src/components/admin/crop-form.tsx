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
  slug: "admin-crop-slug",
  category: "admin-crop-category",
  seasons: "admin-crop-seasons",
  image: "admin-crop-image",
  varieties: "admin-crop-varieties",
  originDistricts: "admin-crop-origin-districts",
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

  if (normalized.includes("slug")) fields.push("slug");
  if (normalized.includes("name")) fields.push("name");
  if (normalized.includes("category")) fields.push("category");
  if (normalized.includes("season")) fields.push("seasons");
  if (normalized.includes("image")) fields.push("image");
  if (normalized.includes("variet")) fields.push("varieties");
  if (normalized.includes("origin") || normalized.includes("district")) {
    fields.push("originDistricts");
  }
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

  const categoryOptions = Array.from(
    new Set([values.category.trim(), ...CROP_CATEGORIES])
  ).filter((category) => category.length > 0);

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
            ...(normalized.includes("slug") ? { slug: message } : {}),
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
            htmlFor={FIELD_IDS.slug}
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Slug
          </label>
          <Input
            id={FIELD_IDS.slug}
            name="slug"
            type="text"
            required
            maxLength={180}
            autoComplete="off"
            value={values.slug}
            onChange={(event) => updateField("slug", event.target.value)}
            disabled={isSubmitting}
            placeholder="e.g. himsagar-mango"
            aria-invalid={Boolean(errors.slug) || undefined}
            aria-describedby={
              errors.slug ? "admin-crop-slug-error" : "admin-crop-slug-hint"
            }
            className="h-10 px-3 font-mono text-sm"
          />
          <p
            id="admin-crop-slug-hint"
            className="mt-1.5 text-xs leading-5 text-muted-foreground"
          >
            Lowercase letters, numbers and single hyphens only.
          </p>
          <FieldError id="admin-crop-slug-error" message={errors.slug} />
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
            {categoryOptions.map((category) => (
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
            htmlFor={FIELD_IDS.seasons}
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Seasons
          </label>
          <Input
            id={FIELD_IDS.seasons}
            name="seasons"
            type="text"
            autoComplete="off"
            value={values.seasons}
            onChange={(event) => updateField("seasons", event.target.value)}
            disabled={isSubmitting}
            placeholder="e.g. May to July, Summer"
            aria-invalid={Boolean(errors.seasons) || undefined}
            aria-describedby={
              errors.seasons
                ? "admin-crop-seasons-error"
                : "admin-crop-seasons-hint"
            }
            className="h-10 px-3"
          />
          <p
            id="admin-crop-seasons-hint"
            className="mt-1.5 text-xs leading-5 text-muted-foreground"
          >
            Separate multiple seasons with commas.
          </p>
          <FieldError id="admin-crop-seasons-error" message={errors.seasons} />
        </div>

        <div className="sm:col-span-2">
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
            placeholder="https://example.com/crop-image.jpg"
            aria-invalid={Boolean(errors.image) || undefined}
            aria-describedby={
              errors.image ? "admin-crop-image-error" : undefined
            }
            className="h-10 px-3"
          />
          <FieldError id="admin-crop-image-error" message={errors.image} />
        </div>

        <div>
          <label
            htmlFor={FIELD_IDS.varieties}
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Varieties{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </label>
          <Input
            id={FIELD_IDS.varieties}
            name="varieties"
            type="text"
            autoComplete="off"
            value={values.varieties}
            onChange={(event) => updateField("varieties", event.target.value)}
            disabled={isSubmitting}
            placeholder="e.g. Himsagar, Langra"
            aria-invalid={Boolean(errors.varieties) || undefined}
            aria-describedby={
              errors.varieties
                ? "admin-crop-varieties-error"
                : "admin-crop-varieties-hint"
            }
            className="h-10 px-3"
          />
          <p
            id="admin-crop-varieties-hint"
            className="mt-1.5 text-xs leading-5 text-muted-foreground"
          >
            Separate multiple varieties with commas.
          </p>
          <FieldError
            id="admin-crop-varieties-error"
            message={errors.varieties}
          />
        </div>

        <div>
          <label
            htmlFor={FIELD_IDS.originDistricts}
            className="mb-1.5 block text-sm font-semibold text-foreground"
          >
            Origin districts{" "}
            <span className="font-normal text-muted-foreground">
              (optional)
            </span>
          </label>
          <Input
            id={FIELD_IDS.originDistricts}
            name="originDistricts"
            type="text"
            autoComplete="off"
            value={values.originDistricts}
            onChange={(event) =>
              updateField("originDistricts", event.target.value)
            }
            disabled={isSubmitting}
            placeholder="e.g. Rajshahi, Chapainawabganj"
            aria-invalid={Boolean(errors.originDistricts) || undefined}
            aria-describedby={
              errors.originDistricts
                ? "admin-crop-origin-districts-error"
                : "admin-crop-origin-districts-hint"
            }
            className="h-10 px-3"
          />
          <p
            id="admin-crop-origin-districts-hint"
            className="mt-1.5 text-xs leading-5 text-muted-foreground"
          >
            Separate multiple districts with commas.
          </p>
          <FieldError
            id="admin-crop-origin-districts-error"
            message={errors.originDistricts}
          />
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
