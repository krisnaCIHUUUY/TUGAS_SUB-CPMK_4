import { RouteGuard } from "@/components/auth/RouteGuard";
import { RuangKerja } from "@/components/workspace/RuangKerja";

export default function ProyekPage() {
  return (
    <RouteGuard>
      <RuangKerja />
    </RouteGuard>
  );
}
