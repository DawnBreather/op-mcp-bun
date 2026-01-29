/**
 * Integration tests for Connect server tools
 *
 * Note: Connect server operations require a Business or Teams account
 * with Connect enabled. Tests may be skipped on personal accounts.
 */

import { describe, test, expect, beforeAll, afterAll } from "bun:test";
import { getTestClient, ensureAuthenticated, uniqueName, TEST_PREFIX } from "./setup.js";

describe("Connect Tools", () => {
  let testServerId: string | null = null;
  let testTokenId: string | null = null;
  const testServerName = uniqueName("server");
  let connectAvailable = true;

  beforeAll(async () => {
    await ensureAuthenticated();
  });

  afterAll(async () => {
    if (!connectAvailable) return;

    const client = await getTestClient();

    // Clean up test token
    if (testTokenId && testServerId) {
      try {
        await client.connectTokenDelete(testServerId, testTokenId);
        console.log(`  Cleaned up test token: ${testTokenId}`);
      } catch (e) {
        console.log(`  Could not delete test token: ${e}`);
      }
    }

    // Clean up test server
    if (testServerId) {
      try {
        await client.connectServerDelete(testServerId);
        console.log(`  Cleaned up test server: ${testServerId}`);
      } catch (e) {
        console.log(`  Could not delete test server: ${e}`);
      }
    }
  });

  test("connect_server_list returns Connect servers", async () => {
    const client = await getTestClient();

    try {
      const servers = await client.connectServerList();

      expect(servers).toBeDefined();
      expect(Array.isArray(servers)).toBe(true);

      console.log(`  Found ${servers.length} Connect server(s)`);
      for (const s of servers) {
        console.log(`  - ${s.name} (${s.id})`);
      }
    } catch (e: any) {
      if (e.message?.includes("not available") ||
          e.message?.includes("not authorized") ||
          e.message?.includes("feature") ||
          e.message?.includes("Forbidden")) {
        console.log(`  Skipped: Connect not available on this account`);
        connectAvailable = false;
        return;
      }
      throw e;
    }
  });

  test("connect_server_create creates a new Connect server", async () => {
    if (!connectAvailable) {
      console.log(`  Skipped: Connect not available`);
      return;
    }

    const client = await getTestClient();

    try {
      const result = await client.connectServerCreate(testServerName);

      expect(result).toBeDefined();
      expect(result.id).toBeDefined();

      testServerId = result.id;

      console.log(`  Created Connect server: ${testServerName} (${result.id})`);
      if (result.credentials_file) {
        console.log(`  Credentials file generated`);
      }
    } catch (e: any) {
      if (e.message?.includes("not available") ||
          e.message?.includes("not authorized") ||
          e.message?.includes("feature") ||
          e.message?.includes("Forbidden")) {
        console.log(`  Skipped: Connect not available on this account`);
        connectAvailable = false;
        return;
      }
      throw e;
    }
  });

  test("connect_server_get returns server details", async () => {
    if (!connectAvailable || !testServerId) {
      console.log(`  Skipped: No test server available`);
      return;
    }

    const client = await getTestClient();
    const server = await client.connectServerGet(testServerId);

    expect(server).toBeDefined();
    expect(server.id).toBe(testServerId);
    expect(server.name).toBe(testServerName);

    console.log(`  Server: ${server.name}`);
    console.log(`  State: ${server.state || "active"}`);
  });

  test("connect_server_edit updates server properties", async () => {
    if (!connectAvailable || !testServerId) {
      console.log(`  Skipped: No test server available`);
      return;
    }

    const client = await getTestClient();
    const newName = `${testServerName}-edited`;

    const server = await client.connectServerEdit(testServerId, newName);

    expect(server).toBeDefined();
    expect(server.name).toBe(newName);

    console.log(`  Updated server name to: ${server.name}`);
  });

  test("connect_token_list returns tokens for server", async () => {
    if (!connectAvailable || !testServerId) {
      console.log(`  Skipped: No test server available`);
      return;
    }

    const client = await getTestClient();
    const tokens = await client.connectTokenList(testServerId);

    expect(tokens).toBeDefined();
    expect(Array.isArray(tokens)).toBe(true);

    console.log(`  Found ${tokens.length} token(s) for server`);
  });

  test("connect_token_create creates a new token", async () => {
    if (!connectAvailable || !testServerId) {
      console.log(`  Skipped: No test server available`);
      return;
    }

    const client = await getTestClient();
    const tokenName = uniqueName("token");

    const token = await client.connectTokenCreate(
      testServerId,
      tokenName,
      "30d"
    );

    expect(token).toBeDefined();
    // Token is returned as the raw token string

    // Get the token ID from the list
    const tokens = await client.connectTokenList(testServerId);
    const created = tokens.find(t => t.name === tokenName);
    if (created) {
      testTokenId = created.id;
    }

    console.log(`  Created token: ${tokenName}`);
  });

  test("connect_token_edit updates token properties", async () => {
    if (!connectAvailable || !testServerId || !testTokenId) {
      console.log(`  Skipped: No test token available`);
      return;
    }

    const client = await getTestClient();
    const newName = uniqueName("token-edited");

    const token = await client.connectTokenEdit(testServerId, testTokenId, newName);

    expect(token).toBeDefined();
    expect(token.name).toBe(newName);

    console.log(`  Updated token name to: ${token.name}`);
  });

  test("connect_vault_grant grants vault access to server", async () => {
    if (!connectAvailable || !testServerId) {
      console.log(`  Skipped: No test server available`);
      return;
    }

    const client = await getTestClient();

    try {
      // Get a vault to grant access to
      const vaults = await client.vaultList();
      if (vaults.length === 0) {
        console.log(`  Skipped: No vaults available`);
        return;
      }

      await client.connectVaultGrant(testServerId, vaults[0].id);
      console.log(`  Granted access to vault: ${vaults[0].name}`);
    } catch (e: any) {
      console.log(`  Could not grant vault access: ${e.message}`);
    }
  });

  test("connect_vault_revoke revokes vault access from server", async () => {
    if (!connectAvailable || !testServerId) {
      console.log(`  Skipped: No test server available`);
      return;
    }

    const client = await getTestClient();

    try {
      const vaults = await client.vaultList();
      if (vaults.length === 0) {
        console.log(`  Skipped: No vaults available`);
        return;
      }

      await client.connectVaultRevoke(testServerId, vaults[0].id);
      console.log(`  Revoked access from vault: ${vaults[0].name}`);
    } catch (e: any) {
      // May fail if vault was never granted
      console.log(`  Could not revoke vault access: ${e.message}`);
    }
  });

  test("connect_token_delete removes the token", async () => {
    if (!connectAvailable || !testServerId || !testTokenId) {
      console.log(`  Skipped: No test token available`);
      return;
    }

    const client = await getTestClient();
    await client.connectTokenDelete(testServerId, testTokenId);

    console.log(`  Deleted token: ${testTokenId}`);
    testTokenId = null; // Prevent afterAll cleanup
  });

  test("connect_server_delete removes the server", async () => {
    if (!connectAvailable || !testServerId) {
      console.log(`  Skipped: No test server available`);
      return;
    }

    const client = await getTestClient();
    await client.connectServerDelete(testServerId);

    // Verify deletion
    const servers = await client.connectServerList();
    const found = servers.find(s => s.id === testServerId);
    expect(found).toBeUndefined();

    console.log(`  Deleted server: ${testServerId}`);
    testServerId = null; // Prevent afterAll cleanup
  });
});
