import { Logo } from "@/components/shell/logo";
import { Container } from "@/components/ui/container";

import { LoginForm } from "./login-form";

export default function StaffLoginPage() {
  return (
    <main className="py-12">
      <Container size="family">
        <Logo />
        <h1 className="mt-8 font-display text-title text-forest">Staff sign in</h1>
        <LoginForm />
      </Container>
    </main>
  );
}
