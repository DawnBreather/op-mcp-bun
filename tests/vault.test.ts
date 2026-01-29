/**
 * Integration tests for vault tools
 */

import { describe, test, expect, beforeAll, afterAll } from "bun:test";
import { getTestClient, ensureAuthenticated, uniqueName, TEST_PREFIX } from "./setup.js";

describe("Vault Tools", () => {
  let testVaultId: string | null = null;
  const testVaultName = uniqueName("vault");

  beforeAll(async () => {
    await ensureAuthenticated();
  });

  afterAll(async () => {
    // Clean up test vault
    if (testVaultId) {
      const client = await getTestClient();
      try {
        await client.vaultDelete(testVaultId);
        console.log(`  Cleaned up test vault: ${testVaultId}`);
      } catch (e) {
        console.log(`  Could not delete test vault: ${e}`);
      }
    }
  });

  test("vault_list returns all vaults", async () => {
    const client = await getTestClient();
    const vaults = await client.vaultList();

    expect(vaults).toBeDefined();
    expect(Array.isArray(vaults)).toBe(true);
    expect(vaults.length).toBeGreaterThan(0);

    const vault = vaults[0];
    expect(vault.id).toBeDefined();
    expect(vault.name).toBeDefined();

    console.log(`  Found ${vaults.length} vault(s)`);
    for (const v of vaults.slice(0, 5)) {
      console.log(`  - ${v.name} (${v.id})`);
    }
    if (vaults.length > 5) {
      console.log(`  ... and ${vaults.length - 5} more`);
    }
  });

  test("vault_get returns vault details", async () => {
    const client = await getTestClient();
    const vaults = await client.vaultList();
    expect(vaults.length).toBeGreaterThan(0);

    const vault = await client.vaultGet(vaults[0].id);

    expect(vault).toBeDefined();
    expect(vault.id).toBe(vaults[0].id);
    expect(vault.name).toBeDefined();
    expect(vault.type).toBeDefined();

    console.log(`  Vault: ${vault.name}`);
    console.log(`  Type: ${vault.type}`);
    console.log(`  Items: ${vault.items || 0}`);
  });

  test("vault_create creates a new vault", async () => {
    const client = await getTestClient();

    const vault = await client.vaultCreate(
      testVaultName,
      "Integration test vault"
    );

    expect(vault).toBeDefined();
    expect(vault.id).toBeDefined();
    expect(vault.name).toBe(testVaultName);

    testVaultId = vault.id;

    console.log(`  Created vault: ${vault.name} (${vault.id})`);
  });

  test("vault_edit updates vault properties", async () => {
    if (!testVaultId) {
      throw new Error("Test vault not created");
    }

    const client = await getTestClient();
    const newDescription = "Updated description";

    const vault = await client.vaultEdit(
      testVaultId,
      undefined, // name unchanged
      newDescription
    );

    expect(vault).toBeDefined();
    expect(vault.id).toBe(testVaultId);

    console.log(`  Updated vault description`);
  });

  test("vault_user_list returns users with vault access", async () => {
    if (!testVaultId) {
      throw new Error("Test vault not created");
    }

    const client = await getTestClient();
    const users = await client.vaultUserList(testVaultId);

    expect(users).toBeDefined();
    expect(Array.isArray(users)).toBe(true);

    console.log(`  Found ${users.length} user(s) with access`);
    for (const user of users) {
      console.log(`  - ${user.email || user.id} (${user.permissions?.join(", ")})`);
    }
  });

  test("vault_group_list returns groups with vault access", async () => {
    if (!testVaultId) {
      throw new Error("Test vault not created");
    }

    const client = await getTestClient();
    const groups = await client.vaultGroupList(testVaultId);

    expect(groups).toBeDefined();
    expect(Array.isArray(groups)).toBe(true);

    console.log(`  Found ${groups.length} group(s) with access`);
    for (const group of groups) {
      console.log(`  - ${group.name || group.id} (${group.permissions?.join(", ")})`);
    }
  });

  // Note: vault_user_grant, vault_user_revoke, vault_group_grant, vault_group_revoke
  // require specific users/groups to exist. Tested in user/group tests.

  test("vault_delete removes the vault", async () => {
    if (!testVaultId) {
      throw new Error("Test vault not created");
    }

    const client = await getTestClient();
    await client.vaultDelete(testVaultId);

    // Verify deletion
    const vaults = await client.vaultList();
    const found = vaults.find(v => v.id === testVaultId);
    expect(found).toBeUndefined();

    console.log(`  Deleted vault: ${testVaultId}`);
    testVaultId = null; // Prevent afterAll cleanup
  });
});
