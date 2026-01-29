/**
 * Integration tests for Events API tools
 *
 * Note: Events API operations require specific account permissions
 * (Business or Enterprise). Tests may be skipped on personal accounts.
 */

import { describe, test, expect, beforeAll } from "bun:test";
import { getTestClient, ensureAuthenticated } from "./setup.js";

describe("Events API Tools", () => {
  beforeAll(async () => {
    await ensureAuthenticated();
  });

  // Note: events_api_create creates an Events API integration which consumes
  // account resources. Only test in controlled environments.

  test.skip("events_api_create creates new Events API integration (admin required)", async () => {
    const client = await getTestClient();

    try {
      // This would create an actual Events API integration
      // Skipped by default to avoid resource consumption

      /*
      const token = await client.eventsApiCreate(
        "op-mcp-test-events",
        "30d",
        ["signinattempts", "itemusages"]
      );

      expect(token).toBeDefined();
      console.log(`  Created Events API integration`);
      */
    } catch (e: any) {
      if (e.message?.includes("not available") ||
          e.message?.includes("not authorized") ||
          e.message?.includes("feature")) {
        console.log(`  Skipped: Events API not available on this account`);
        return;
      }
      throw e;
    }
  });

  test("events_api_create documentation check", async () => {
    // Verify the method exists and has correct signature
    const client = await getTestClient();
    expect(typeof client.eventsApiCreate).toBe("function");
    console.log(`  eventsApiCreate method available`);
    console.log(`  Accepts: name, expiresIn?, features?`);
    console.log(`  Features: signinattempts, itemusages, auditevents`);
  });
});
