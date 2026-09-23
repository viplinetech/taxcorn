import type { Metadata } from "next";
import { RegisterForm } from "./register-form";

export const metadata: Metadata = {
  title: "Create Your Free Account | TaxCorn",
  description:
    "Sign up for TaxCorn in seconds. Add your business details and connect HMRC after you log in.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
