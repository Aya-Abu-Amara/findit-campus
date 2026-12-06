import { createFileRoute } from "@tanstack/react-router";

import { AuthForm } from "@/components/AuthForm";

export const Route = createFileRoute("/register")({
  head: () => ({
    meta: [
      { title: "Create Account — FindIt Campus" },
      {
        name: "description",
        content: "Create your FindIt Campus account with your university email.",
      },
      { property: "og:title", content: "Create Account — FindIt Campus" },
      {
        property: "og:description",
        content: "Create your FindIt Campus account with your university email.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  return <AuthForm mode="register" />;
}
