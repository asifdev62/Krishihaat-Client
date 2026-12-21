import { NotFoundContent } from "@/components/common/not-found-content";

export default function BatchNotFound() {
  return (
    <main>
      <NotFoundContent
        title="Harvest batch not found"
        description="This harvest batch may have been removed, cancelled, or the link is incorrect. Browse other open harvests from verified farmer groups instead."
      />
    </main>
  );
}
