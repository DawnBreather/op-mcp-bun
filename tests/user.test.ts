/**
 * Integration tests for user tools
 *
 * Note: Most user operations require admin privileges and may not be available
 * on personal accounts. Tests are designed to be read-only where possible.
 */

import { describe, test, expect, beforeAll } from "bun:test";
import { getTestClient, ensureAuthenticated } from "./setup.js";

describe("User Tools", () => {
  beforeAll(async () => {
    await ensureAuthenticated();
  });

  test("user_list returns users in account", async () => {
    const client = await getTestClient();

    try {
      const users = await client.userList();

      expect(users).toBeDefined();
      expect(Array.isArray(users)).toBe(true);
      expect(users.length).toBeGreaterThan(0);

      const user = users[0];
      expect(user.id).toBeDefined();
      expect(user.email).toBeDefined();

      console.log(`  Found ${users.length} user(s)`);
      for (const u of users.slice(0, 5)) {
        console.log(`  - ${u.email} (${u.state || "active"})`);
      }
      if (users.length > 5) {
        console.log(`  ... and ${users.length - 5} more`);
      }
    } catch (e: any) {
      if (e.message?.includes("not authorized") || e.message?.includes("permission")) {
        console.log(`  Skipped: Requires admin privileges`);
        return;
      }
      throw e;
    }
  });

  test("user_get returns user details", async () => {
    const client = await getTestClient();

    try {
      const users = await client.userList();
      if (users.length === 0) {
        console.log(`  Skipped: No users found`);
        return;
      }

      const user = await client.userGet(users[0].id);

      expect(user).toBeDefined();
      expect(user.id).toBe(users[0].id);
      expect(user.email).toBeDefined();
      expect(user.name).toBeDefined();

      console.log(`  User: ${user.name}`);
      console.log(`  Email: ${user.email}`);
      console.log(`  State: ${user.state || "active"}`);
      console.log(`  Type: ${user.type || "unknown"}`);
    } catch (e: any) {
      if (e.message?.includes("not authorized") || e.message?.includes("permission")) {
        console.log(`  Skipped: Requires admin privileges`);
        return;
      }
      throw e;
    }
  });

  test("user_list with group filter", async () => {
    const client = await getTestClient();

    try {
      const groups = await client.groupList();
      if (groups.length === 0) {
        console.log(`  Skipped: No groups found`);
        return;
      }

      const users = await client.userList(groups[0].id);

      // API may return null if group has no users
      if (users === null) {
        console.log(`  Group ${groups[0].name} has no users`);
        return;
      }

      expect(users).toBeDefined();
      expect(Array.isArray(users)).toBe(true);

      console.log(`  Found ${users.length} user(s) in group ${groups[0].name}`);
    } catch (e: any) {
      if (e.message?.includes("not authorized") || e.message?.includes("permission")) {
        console.log(`  Skipped: Requires admin privileges`);
        return;
      }
      throw e;
    }
  });

  // Note: User provisioning, confirmation, editing, suspension, reactivation,
  // and deletion are destructive operations that require admin privileges
  // and should only be tested in isolated environments.

  test.skip("user_provision creates new user (admin required)", async () => {
    // Intentionally skipped - would create actual user
  });

  test.skip("user_confirm confirms pending user (admin required)", async () => {
    // Intentionally skipped - requires pending user
  });

  test.skip("user_edit modifies user (admin required)", async () => {
    // Intentionally skipped - would modify user
  });

  test.skip("user_suspend suspends user (admin required)", async () => {
    // Intentionally skipped - would suspend user
  });

  test.skip("user_reactivate reactivates user (admin required)", async () => {
    // Intentionally skipped - requires suspended user
  });

  test.skip("user_delete removes user (admin required)", async () => {
    // Intentionally skipped - would delete user
  });
});
