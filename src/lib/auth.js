import { betterAuth } from "better-auth";
import { APIError } from "better-auth/api";
import { jwt } from "better-auth/plugins/jwt";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { getMongoClient, getMongoDb } from "./mongodb";

const ALLOWED_SIGNUP_ROLES = new Set(["user", "vendor"]);

const baseURL = (
  process.env.BETTER_AUTH_URL ||
  process.env.NEXT_PUBLIC_APP_URL ||
  "http://localhost:3000"
).replace(/\/$/, "");

const jwtIssuer = (process.env.AUTH_ISSUER || baseURL).replace(/\/$/, "");
const jwtAudience = (
  process.env.AUTH_AUDIENCE ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_SERVER_URL ||
  "http://localhost:8000"
).replace(/\/$/, "");

const trustedOrigins = Array.from(
  new Set(
    [
      baseURL,
      process.env.NEXT_PUBLIC_APP_URL,
      process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
      "http://localhost:3000",
      "http://127.0.0.1:3000",
    ]
      .filter(Boolean)
      .map((origin) => origin.replace(/\/$/, ""))
  )
);

const client = getMongoClient();
const db = getMongoDb();

const socialProviders = {};
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  socialProviders.google = {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  };
}

export const auth = betterAuth({
  baseURL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins,
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders,
  database: mongodbAdapter(db, {
    client,
  }),
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: true,
      },
      premium: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      address: {
        type: "string",
        required: false,
        input: true,
      },
      shopName: {
        type: "string",
        required: false,
        input: true,
      },
      shopDescription: {
        type: "string",
        required: false,
        input: true,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          const requestedRole =
            typeof user.role === "string" && user.role.trim()
              ? user.role.trim().toLowerCase()
              : "user";

          if (!ALLOWED_SIGNUP_ROLES.has(requestedRole)) {
            throw new APIError("BAD_REQUEST", {
              message:
                "Invalid account role. Only 'user' or 'vendor' accounts can be registered.",
            });
          }

          const name = typeof user.name === "string" ? user.name.trim() : "";
          if (name.length < 2 || name.length > 80) {
            throw new APIError("BAD_REQUEST", {
              message: "Name must be between 2 and 80 characters.",
            });
          }

          if (requestedRole === "vendor" && user.shopName !== undefined) {
            const shopName =
              typeof user.shopName === "string" ? user.shopName.trim() : "";
            if (shopName && shopName.length > 200) {
              throw new APIError("BAD_REQUEST", {
                message: "Shop name must be 200 characters or fewer.",
              });
            }
          }

          return {
            data: {
              ...user,
              role: requestedRole,
              // Never allow clients to set premium at signup.
              premium: false,
            },
          };
        },
      },
      update: {
        before: async (user) => {
          // Strip privileged fields from any client-initiated Better Auth update.
          const safeData = { ...user };
          delete safeData.role;
          delete safeData.premium;
          return { data: safeData };
        },
      },
    },
  },
  plugins: [
    jwt({
      jwks: {
        keyPairConfig: {
          alg: "EdDSA",
          crv: "Ed25519",
        },
      },
      jwt: {
        issuer: jwtIssuer,
        audience: jwtAudience,
        expirationTime: "15m",
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
        }),
      },
    }),
  ],
});
