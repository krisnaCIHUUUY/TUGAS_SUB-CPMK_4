import { RouteGuard } from "@/components/auth/RouteGuard";
import { DasborProyek } from "@/components/dashboard/DasborProyek";

export default function HomePage() {
  return (
    <RouteGuard>
      <DasborProyek />
    </RouteGuard>
  );
}
