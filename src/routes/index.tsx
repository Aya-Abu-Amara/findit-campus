import { createFileRoute } from "@tanstack/react-router";

import { AuthForm } from "@/components/AuthForm";

// Login is the initial page. No og:image here, so hosting supplies the preview image.
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Log In — FindIt Campus" },
      {
        name: "description",
        content: "Log in with your university email to report and find lost items on campus.",
      },
      { property: "og:title", content: "Log In — FindIt Campus" },
      {
        property: "og:description",
        content: "Log in with your university email to report and find lost items on campus.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  return <AuthForm mode="login" />;
}
