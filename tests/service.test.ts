/**
 * Integration tests for service account tools
 *
 * Note: Service account operations require specific account permissions.
 * Tests may be skipped on accounts without this feature.
 */

import { describe, test, expect, beforeAll } from "bun:test";
import { getTestClient, ensureAuthenticated } from "./setup.js";

describe("Service Account Tools", () => {
  beforeAll(async () => {
    await ensureAuthenticated();
  });

  test("service_account_ratelimit returns rate limit info", async () => {
    const client = await getTestClient();

    try {
      const rateLimit = await client.serviceAccountRatelimit();

      expect(rateLimit).toBeDefined();

      console.log(`  Rate limit info retrieved`);
      if (rateLimit.limit) {
        console.log(`  Limit: ${rateLimit.limit}`);
      }
      if (rateLimit.remaining) {
        console.log(`  Remaining: ${rateLimit.remaining}`);
      }
      if (rateLimit.reset) {
        console.log(`  Reset: ${rateLimit.reset}`);
      }
    } catch (e: any) {
      if (e.message?.includes("not available") ||
          e.message?.includes("not authorized") ||
          e.message?.includes("service account")) {
        console.log(`  Skipped: Only available when using a service account`);
        return;
      }
      throw e;
    }
  });

  // Note: service_account_create is a destructive operation that creates
  // actual service accounts. It should only be tested in controlled environments.

  test.skip("service_account_create creates new service account (admin required)", async () => {
    // Intentionally skipped - would create actual service account
    // Requires admin privileges and consumes account resources
  });
});
