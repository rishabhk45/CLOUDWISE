import { LoginForm } from "@/components/auth/LoginForm";

export const metadata = {
  title: "Sign In — CloudWise",
  description: "Sign in with the evaluator test account to save scenarios.",
};

export default function LoginPage() {
  return (
    <div className="py-6">
      <LoginForm />
    </div>
  );
}
