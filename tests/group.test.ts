/**
 * Integration tests for group tools
 */

import { describe, test, expect, beforeAll, afterAll } from "bun:test";
import { getTestClient, ensureAuthenticated, uniqueName, TEST_PREFIX } from "./setup.js";

describe("Group Tools", () => {
  let testGroupId: string | null = null;
  const testGroupName = uniqueName("group");

  beforeAll(async () => {
    await ensureAuthenticated();
  });

  afterAll(async () => {
    // Clean up test group
    if (testGroupId) {
      const client = await getTestClient();
      try {
        await client.groupDelete(testGroupId);
        console.log(`  Cleaned up test group: ${testGroupId}`);
      } catch (e) {
        console.log(`  Could not delete test group: ${e}`);
      }
    }
  });

  test("group_list returns groups in account", async () => {
    const client = await getTestClient();

    try {
      const groups = await client.groupList();

      expect(groups).toBeDefined();
      expect(Array.isArray(groups)).toBe(true);

      console.log(`  Found ${groups.length} group(s)`);
      for (const g of groups.slice(0, 5)) {
        console.log(`  - ${g.name} (${g.id})`);
      }
      if (groups.length > 5) {
        console.log(`  ... and ${groups.length - 5} more`);
      }
    } catch (e: any) {
      if (e.message?.includes("not authorized") || e.message?.includes("permission") || e.message?.includes("Forbidden")) {
        console.log(`  Skipped: Requires admin privileges`);
        return;
      }
      throw e;
    }
  });

  test("group_create creates a new group", async () => {
    const client = await getTestClient();

    try {
      const group = await client.groupCreate(
        testGroupName,
        "Integration test group for op-mcp"
      );

      expect(group).toBeDefined();
      expect(group.id).toBeDefined();
      expect(group.name).toBe(testGroupName);

      testGroupId = group.id;

      console.log(`  Created group: ${group.name} (${group.id})`);
    } catch (e: any) {
      if (e.message?.includes("not authorized") || e.message?.includes("permission") || e.message?.includes("Forbidden")) {
        console.log(`  Skipped: Requires admin privileges`);
        return;
      }
      throw e;
    }
  });

  test("group_get returns group details", async () => {
    const client = await getTestClient();

    try {
      const groups = await client.groupList();
      if (groups.length === 0) {
        console.log(`  Skipped: No groups found`);
        return;
      }

      const targetGroupId = testGroupId || groups[0].id;
      const group = await client.groupGet(targetGroupId);

      expect(group).toBeDefined();
      expect(group.id).toBe(targetGroupId);
      expect(group.name).toBeDefined();

      console.log(`  Group: ${group.name}`);
      console.log(`  Description: ${group.description || "(none)"}`);
      console.log(`  State: ${group.state || "active"}`);
    } catch (e: any) {
      if (e.message?.includes("not authorized") || e.message?.includes("permission") || e.message?.includes("Forbidden")) {
        console.log(`  Skipped: Requires admin privileges`);
        return;
      }
      throw e;
    }
  });

  test("group_edit updates group properties", async () => {
    if (!testGroupId) {
      console.log(`  Skipped: Test group not created`);
      return;
    }

    const client = await getTestClient();

    try {
      const newDescription = "Updated description";
      const group = await client.groupEdit(
        testGroupId,
        undefined, // name unchanged
        newDescription
      );

      expect(group).toBeDefined();
      expect(group.id).toBe(testGroupId);

      console.log(`  Updated group description`);
    } catch (e: any) {
      if (e.message?.includes("not authorized") || e.message?.includes("permission") || e.message?.includes("Forbidden")) {
        console.log(`  Skipped: Requires admin privileges`);
        return;
      }
      throw e;
    }
  });

  test("group_user_list returns group members", async () => {
    const client = await getTestClient();

    try {
      const groups = await client.groupList();
      if (groups.length === 0) {
        console.log(`  Skipped: No groups found`);
        return;
      }

      // Use a built-in group that likely has members
      const adminGroup = groups.find(g => g.name?.toLowerCase().includes("admin"));
      const targetGroup = adminGroup || groups[0];

      const members = await client.groupUserList(targetGroup.id);

      expect(members).toBeDefined();
      expect(Array.isArray(members)).toBe(true);

      console.log(`  Group "${targetGroup.name}" has ${members.length} member(s)`);
      for (const member of members.slice(0, 5)) {
        console.log(`  - ${member.email || member.id} (${member.role || "member"})`);
      }
    } catch (e: any) {
      if (e.message?.includes("not authorized") || e.message?.includes("permission") || e.message?.includes("Forbidden")) {
        console.log(`  Skipped: Requires admin privileges`);
        return;
      }
      throw e;
    }
  });

  // Note: group_user_grant and group_user_revoke require existing users
  // and admin privileges. Tested minimally here.

  test.skip("group_user_grant adds user to group (admin required)", async () => {
    // Would require a valid user ID
  });

  test.skip("group_user_revoke removes user from group (admin required)", async () => {
    // Would require a user in the test group
  });

  test("group_delete removes the group", async () => {
    if (!testGroupId) {
      console.log(`  Skipped: Test group not created`);
      return;
    }

    const client = await getTestClient();

    try {
      await client.groupDelete(testGroupId);

      // Verify deletion
      const groups = await client.groupList();
      const found = groups.find(g => g.id === testGroupId);
      expect(found).toBeUndefined();

      console.log(`  Deleted group: ${testGroupId}`);
      testGroupId = null; // Prevent afterAll cleanup
    } catch (e: any) {
      if (e.message?.includes("not authorized") || e.message?.includes("permission") || e.message?.includes("Forbidden")) {
        console.log(`  Skipped: Requires admin privileges`);
        return;
      }
      throw e;
    }
  });
});
