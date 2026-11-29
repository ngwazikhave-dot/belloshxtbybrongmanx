export function resolveOrderCookieSecret(configuredSecret: string | undefined, nodeEnv: string | undefined) {
  const secret = configuredSecret?.trim();
  if (secret && (nodeEnv !== "production" || secret.length >= 32)) return secret;
  if (nodeEnv === "production") {
    throw new Error("ORDER_COOKIE_SECRET must be configured with at least 32 characters in production.");
  }
  return "bello-dev-secret";
}

export function resolveOrderIpSalt(configuredSalt: string | undefined, nodeEnv: string | undefined) {
  const salt = configuredSalt?.trim();
  if (salt && (nodeEnv !== "production" || salt.length >= 32)) return salt;
  if (nodeEnv === "production") {
    throw new Error("ORDER_IP_SALT must be configured with at least 32 characters in production.");
  }
  return "bello";
}

export function orderCookieSecret() {
  return resolveOrderCookieSecret(process.env.ORDER_COOKIE_SECRET, process.env.NODE_ENV);
}

export function orderIpSalt() {
  return resolveOrderIpSalt(process.env.ORDER_IP_SALT, process.env.NODE_ENV);
}
