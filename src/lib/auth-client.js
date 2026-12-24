import { createAuthClient } from "better-auth/react";
import { jwtClient } from "better-auth/client/plugins";

function resolveClientBaseUrl() {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }
  return (
    process.env.NEXT_PUBLIC_APP_URL ||
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL ||
    "http://localhost:3000"
  );
}

export const authClient = createAuthClient({
  baseURL: resolveClientBaseUrl(),
  plugins: [jwtClient()],
});

export const { useSession, signOut, signIn, signUp, updateUser } = authClient;
