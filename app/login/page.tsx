import { redirect } from "next/navigation";
import { LoginForm } from "@/components/auth/LoginForm";
import { MODE_OPERASI } from "@/lib/config/mode";

export default function LoginPage() {
  if (MODE_OPERASI === "lokal") redirect("/");
  return <LoginForm />;
}
