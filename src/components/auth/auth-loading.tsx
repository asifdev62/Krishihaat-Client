import { BrandLogo } from "@/components/layout/brand-logo";

type AuthLoadingProps = {
  label?: string;
};

export function AuthLoadingScreen({
  label = "Checking your session...",
}: AuthLoadingProps) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-muted/40 px-4">
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-4 text-center"
      >
        <BrandLogo />
        <span
          aria-hidden="true"
          className="size-6 animate-spin rounded-full border-2 border-border border-t-primary"
        />
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export function AuthGuardLoading({
  label = "Checking your permissions...",
}: AuthLoadingProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[40vh] flex-col items-center justify-center gap-3 px-4 py-16 text-center text-sm font-medium text-muted-foreground"
    >
      <span
        aria-hidden="true"
        className="size-6 animate-spin rounded-full border-2 border-border border-t-primary"
      />
      <span>{label}</span>
    </div>
  );
}
