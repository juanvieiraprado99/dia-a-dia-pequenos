import { redirect } from "next/navigation";

/** Mantido por compatibilidade de links antigos; o fluxo vive em `/familia`. */
export default function OnboardingPage() {
  redirect("/familia");
}
