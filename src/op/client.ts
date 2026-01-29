/**
 * Client for interacting with the op CLI
 */

import { OpCommand } from "./command.js";
import { OpError } from "./error.js";
import type {
  WhoAmI,
  Account,
  AccountDetails,
  Vault,
  VaultUserAccess,
  VaultGroupAccess,
  ItemSummary,
  Item,
  ItemTemplate,
  DocumentSummary,
  Document,
  User,
  GroupMember,
  Group,
  ConnectServer,
  ConnectServerCreateResult,
  ConnectToken,
  RateLimitInfo,
} from "./types.js";

export interface OpClientOptions {
  /** Account shorthand to use by default */
  account?: string;
  /** Password for auto-signin (used with account) */
  password?: string;
  /** Service account token (alternative to password auth) */
  serviceAccountToken?: string;
  /** Session token from signin (internal use) */
  sessionToken?: string;
}

export class OpClient {
  private opPath: string;
  private defaultAccount?: string;
  private serviceAccountToken?: string;
  private sessionToken?: string;

  private constructor(opPath: string, options?: OpClientOptions) {
    this.opPath = opPath;
    this.defaultAccount = options?.account;
    this.serviceAccountToken = options?.serviceAccountToken;
    this.sessionToken = options?.sessionToken;
  }

  /**
   * Create a new OpClient, finding the op binary in PATH
   *
   * Supports automatic authentication via environment variables:
   * - OP_SERVICE_ACCOUNT_TOKEN: Use service account token
   * - OP_ACCOUNT + OP_PASSWORD: Use password-based signin
   */
  static async create(): Promise<OpClient> {
    const result = Bun.spawnSync(["which", "op"]);
    if (result.exitCode !== 0) {
      throw OpError.notFound();
    }
    const opPath = result.stdout.toString().trim();
    console.error(`[op-mcp] Found op CLI at: ${opPath}`);

    // Check for service account token first
    const serviceAccountToken = process.env.OP_SERVICE_ACCOUNT_TOKEN;
    if (serviceAccountToken) {
      console.error("[op-mcp] Using service account token authentication");
      return new OpClient(opPath, { serviceAccountToken });
    }

    // Check for password-based auto-signin
    const account = process.env.OP_ACCOUNT;
    const password = process.env.OP_PASSWORD;

    if (account && password) {
      console.error(`[op-mcp] Auto-signin enabled for account: ${account}`);
      const sessionToken = await OpClient.performSignin(opPath, account, password);
      return new OpClient(opPath, { account, sessionToken });
    }

    if (account) {
      console.error(`[op-mcp] Using default account: ${account}`);
      return new OpClient(opPath, { account });
    }

    return new OpClient(opPath);
  }

  /**
   * Perform signin with password and return session token
   */
  private static async performSignin(opPath: string, account: string, password: string): Promise<string> {
    console.error(`[op-mcp] Attempting auto-signin for account: ${account}`);

    const args = ["signin", "--account", account, "--raw"];
    const proc = Bun.spawn([opPath, ...args], {
      stdin: "pipe",
      stdout: "pipe",
      stderr: "pipe",
    });

    // Pipe password to stdin
    proc.stdin.write(password);
    proc.stdin.end();

    const [stdout, stderr, exitCode] = await Promise.all([
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
      proc.exited,
    ]);

    if (exitCode !== 0) {
      console.error(`[op-mcp] Auto-signin failed: ${stderr}`);
      throw OpError.fromStderr(stderr);
    }

    const sessionToken = stdout.trim();
    console.error("[op-mcp] Auto-signin successful");
    return sessionToken;
  }

  /**
   * Create a new OpClient with a specific op binary path
   */
  static withPath(opPath: string, options?: OpClientOptions): OpClient {
    return new OpClient(opPath, options);
  }

  /**
   * Set the default account to use for commands
   */
  withAccount(account?: string): OpClient {
    return new OpClient(this.opPath, {
      account,
      serviceAccountToken: this.serviceAccountToken,
      sessionToken: this.sessionToken,
    });
  }

  /**
   * Get environment variables for spawned processes
   */
  private getEnv(): NodeJS.ProcessEnv {
    const env = { ...process.env };
    if (this.serviceAccountToken) {
      env.OP_SERVICE_ACCOUNT_TOKEN = this.serviceAccountToken;
    }
    if (this.sessionToken && this.defaultAccount) {
      // Set session token for the account (e.g., OP_SESSION_my)
      env[`OP_SESSION_${this.defaultAccount}`] = this.sessionToken;
    }
    return env;
  }

  /**
   * Execute an op command and return the raw output
   */
  private async execute(cmd: OpCommand): Promise<string> {
    // Apply default account if set (but not for service account auth)
    if (this.defaultAccount && !this.serviceAccountToken) {
      cmd = cmd.account(this.defaultAccount);
    }

    // Apply session token if set
    if (this.sessionToken) {
      cmd = cmd.option("session", this.sessionToken);
    }

    const args = cmd.build();
    console.error(`[op-mcp] Executing: ${this.opPath} ${args.join(" ")}`);

    const proc = Bun.spawn([this.opPath, ...args], {
      stdout: "pipe",
      stderr: "pipe",
      env: this.getEnv(),
    });

    const [stdout, stderr, exitCode] = await Promise.all([
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
      proc.exited,
    ]);

    if (exitCode !== 0) {
      console.error(`[op-mcp] Command failed: ${stderr}`);
      throw OpError.fromStderr(stderr);
    }

    console.error(`[op-mcp] Command succeeded, stdout length: ${stdout.length}`);
    return stdout;
  }

  /**
   * Execute a command with stdin input using shell piping
   */
  private async executeWithStdin(cmd: OpCommand, input: string): Promise<string> {
    // Apply default account if set (but not for service account auth)
    if (this.defaultAccount && !this.serviceAccountToken) {
      cmd = cmd.account(this.defaultAccount);
    }

    // Apply session token if set
    if (this.sessionToken) {
      cmd = cmd.option("session", this.sessionToken);
    }

    const args = cmd.build();
    const opCmd = `${this.opPath} ${args.join(" ")}`;
    console.error(`[op-mcp] Executing with stdin: ${opCmd}`);

    // Use shell to pipe input via heredoc
    // Escape single quotes in input by replacing ' with '\''
    const escapedInput = input.replace(/'/g, "'\\''");
    const shellCmd = `printf '%s' '${escapedInput}' | ${opCmd}`;

    const proc = Bun.spawn(["sh", "-c", shellCmd], {
      stdout: "pipe",
      stderr: "pipe",
      env: this.getEnv(),
    });

    const [stdout, stderr, exitCode] = await Promise.all([
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
      proc.exited,
    ]);

    if (exitCode !== 0) {
      console.error(`[op-mcp] Command failed: ${stderr}`);
      throw OpError.fromStderr(stderr);
    }

    console.error(`[op-mcp] Command succeeded, stdout length: ${stdout.length}`);
    return stdout;
  }

  /**
   * Execute a command and parse the JSON output
   */
  private async executeJson<T>(cmd: OpCommand): Promise<T> {
    const output = await this.execute(cmd);
    try {
      return JSON.parse(output) as T;
    } catch (e) {
      throw OpError.parseError(String(e));
    }
  }

  // ============================================================================
  // Auth Methods
  // ============================================================================

  async whoami(): Promise<WhoAmI> {
    return this.executeJson(OpCommand.whoami());
  }

  async signin(account?: string): Promise<string> {
    const cmd = OpCommand.signin().account(account);
    return this.execute(cmd);
  }

  async signout(account?: string, all: boolean = false, forget: boolean = false): Promise<string> {
    const cmd = OpCommand.signout()
      .account(account)
      .flagIf("all", all)
      .flagIf("forget", forget);
    return this.execute(cmd);
  }

  // ============================================================================
  // Account Methods
  // ============================================================================

  async accountList(): Promise<Account[]> {
    return this.executeJson(OpCommand.accountList());
  }

  async accountGet(account?: string): Promise<AccountDetails> {
    return this.executeJson(OpCommand.accountGet(account));
  }

  async accountAdd(address: string, email: string, shorthand?: string): Promise<string> {
    const cmd = OpCommand.accountAdd(address, email).optionOpt("shorthand", shorthand);
    return this.execute(cmd);
  }

  async accountForget(account: string): Promise<string> {
    return this.execute(OpCommand.accountForget(account));
  }

  // ============================================================================
  // Vault Methods
  // ============================================================================

  async vaultList(): Promise<Vault[]> {
    return this.executeJson(OpCommand.vaultList());
  }

  async vaultGet(vault: string): Promise<Vault> {
    return this.executeJson(OpCommand.vaultGet(vault));
  }

  async vaultCreate(
    name: string,
    description?: string,
    icon?: string,
    allowAdminsToManage?: boolean
  ): Promise<Vault> {
    let cmd = OpCommand.vaultCreate(name)
      .optionOpt("description", description)
      .optionOpt("icon", icon);

    if (allowAdminsToManage !== undefined) {
      cmd = cmd.option("allow-admins-to-manage", allowAdminsToManage ? "true" : "false");
    }

    return this.executeJson(cmd);
  }

  async vaultEdit(
    vault: string,
    name?: string,
    description?: string,
    icon?: string,
    travelMode?: boolean
  ): Promise<Vault> {
    const cmd = OpCommand.vaultEdit(vault)
      .optionOpt("name", name)
      .optionOpt("description", description)
      .optionOpt("icon", icon)
      .flagIf("travel-mode", travelMode ?? false);

    // vault edit returns empty output on success, so we execute and then fetch
    await this.execute(cmd);
    return this.vaultGet(vault);
  }

  async vaultDelete(vault: string): Promise<string> {
    return this.execute(OpCommand.vaultDelete(vault));
  }

  async vaultUserList(vault: string): Promise<VaultUserAccess[]> {
    return this.executeJson(OpCommand.vaultUserList(vault));
  }

  async vaultUserGrant(vault: string, user: string, permissions?: string): Promise<string> {
    const cmd = OpCommand.vaultUserGrant(vault, user).optionOpt("permissions", permissions);
    return this.execute(cmd);
  }

  async vaultUserRevoke(vault: string, user: string): Promise<string> {
    return this.execute(OpCommand.vaultUserRevoke(vault, user));
  }

  async vaultGroupList(vault: string): Promise<VaultGroupAccess[]> {
    return this.executeJson(OpCommand.vaultGroupList(vault));
  }

  async vaultGroupGrant(vault: string, group: string, permissions?: string): Promise<string> {
    const cmd = OpCommand.vaultGroupGrant(vault, group).optionOpt("permissions", permissions);
    return this.execute(cmd);
  }

  async vaultGroupRevoke(vault: string, group: string): Promise<string> {
    return this.execute(OpCommand.vaultGroupRevoke(vault, group));
  }

  // ============================================================================
  // Item Methods
  // ============================================================================

  async itemList(
    vault?: string,
    categories?: string[],
    tags?: string[],
    favorite?: boolean
  ): Promise<ItemSummary[]> {
    let cmd = OpCommand.itemList().optionOpt("vault", vault);

    if (categories) {
      for (const cat of categories) {
        cmd = cmd.option("categories", cat);
      }
    }

    if (tags) {
      for (const tag of tags) {
        cmd = cmd.option("tags", tag);
      }
    }

    if (favorite !== undefined) {
      cmd = cmd.flagIf("favorite", favorite);
    }

    return this.executeJson(cmd);
  }

  async itemGet(item: string, vault?: string, reveal: boolean = false): Promise<Item> {
    const cmd = OpCommand.itemGet(item)
      .optionOpt("vault", vault)
      .flagIf("reveal", reveal);
    return this.executeJson(cmd);
  }

  async itemCreate(
    category: string,
    title: string,
    vault?: string,
    generatePassword?: string,
    url?: string,
    tags?: string[],
    fields?: string[],
    favorite: boolean = false
  ): Promise<Item> {
    let cmd = OpCommand.itemCreate(category, title)
      .optionOpt("vault", vault)
      .optionOpt("url", url)
      .flagIf("favorite", favorite);

    if (generatePassword) {
      if (generatePassword === "true") {
        cmd = cmd.flag("generate-password");
      } else {
        // generate-password requires = syntax: --generate-password=recipe
        cmd = cmd.optionEqual("generate-password", generatePassword);
      }
    }

    if (tags) {
      cmd = cmd.optionMulti("tags", tags);
    }

    if (fields) {
      for (const field of fields) {
        cmd = cmd.arg(field);
      }
    }

    return this.executeJson(cmd);
  }

  async itemEdit(
    item: string,
    vault?: string,
    title?: string,
    url?: string,
    generatePassword?: string,
    tags?: string[],
    fields?: string[],
    favorite?: boolean
  ): Promise<Item> {
    let cmd = OpCommand.itemEdit(item)
      .optionOpt("vault", vault)
      .optionOpt("title", title)
      .optionOpt("url", url);

    if (generatePassword) {
      if (generatePassword === "true") {
        cmd = cmd.flag("generate-password");
      } else {
        // generate-password requires = syntax: --generate-password=recipe
        cmd = cmd.optionEqual("generate-password", generatePassword);
      }
    }

    if (favorite !== undefined) {
      if (favorite) {
        cmd = cmd.flag("favorite");
      } else {
        cmd = cmd.option("favorite", "false");
      }
    }

    if (tags) {
      cmd = cmd.optionMulti("tags", tags);
    }

    if (fields) {
      for (const field of fields) {
        cmd = cmd.arg(field);
      }
    }

    return this.executeJson(cmd);
  }

  async itemDelete(item: string, vault?: string, archive: boolean = true): Promise<string> {
    const cmd = OpCommand.itemDelete(item)
      .optionOpt("vault", vault)
      .flagIf("archive", archive);
    return this.execute(cmd);
  }

  async itemMove(item: string, currentVault: string | undefined, destinationVault: string): Promise<string> {
    const cmd = OpCommand.itemMove(item, destinationVault).optionOpt("current-vault", currentVault);
    return this.execute(cmd);
  }

  async itemShare(
    item: string,
    vault?: string,
    expiry?: string,
    emails?: string[],
    viewOnce: boolean = false
  ): Promise<string> {
    let cmd = OpCommand.itemShare(item)
      .optionOpt("vault", vault)
      .optionOpt("expiry", expiry)
      .flagIf("view-once", viewOnce);

    if (emails) {
      cmd = cmd.optionMulti("emails", emails);
    }

    return this.execute(cmd);
  }

  async itemTemplateList(): Promise<ItemTemplate[]> {
    return this.executeJson(OpCommand.itemTemplateList());
  }

  async itemTemplateGet(template: string): Promise<ItemTemplate> {
    return this.executeJson(OpCommand.itemTemplateGet(template));
  }

  // ============================================================================
  // Document Methods
  // ============================================================================

  async documentList(vault?: string): Promise<DocumentSummary[]> {
    const cmd = OpCommand.documentList().optionOpt("vault", vault);
    return this.executeJson(cmd);
  }

  async documentGet(document: string, vault?: string, output?: string): Promise<string> {
    const cmd = OpCommand.documentGet(document)
      .optionOpt("vault", vault)
      .optionOpt("output", output);

    const result = await this.execute(cmd);

    if (output) {
      return "Document saved successfully";
    } else {
      // Return base64-encoded content
      return Buffer.from(result).toString("base64");
    }
  }

  async documentCreate(
    filePath: string,
    vault?: string,
    title?: string,
    tags?: string[]
  ): Promise<Document> {
    const cmd = OpCommand.documentCreate(filePath)
      .optionOpt("vault", vault)
      .optionOpt("title", title)
      .optionMulti("tags", tags);
    return this.executeJson(cmd);
  }

  async documentEdit(
    document: string,
    filePath: string,
    vault?: string,
    title?: string
  ): Promise<Document> {
    const cmd = OpCommand.documentEdit(document, filePath)
      .optionOpt("vault", vault)
      .optionOpt("title", title);

    // document edit returns empty output on success
    await this.execute(cmd);

    // Return minimal document info
    return { id: document, uuid: document, title };
  }

  async documentDelete(document: string, vault?: string, archive: boolean = true): Promise<string> {
    const cmd = OpCommand.documentDelete(document)
      .optionOpt("vault", vault)
      .flagIf("archive", archive);
    return this.execute(cmd);
  }

  // ============================================================================
  // User Methods
  // ============================================================================

  async userList(group?: string, vault?: string): Promise<User[]> {
    const cmd = OpCommand.userList()
      .optionOpt("group", group)
      .optionOpt("vault", vault);
    return this.executeJson(cmd);
  }

  async userGet(user: string): Promise<User> {
    return this.executeJson(OpCommand.userGet(user));
  }

  async userProvision(email: string, name: string, language?: string): Promise<User> {
    const cmd = OpCommand.userProvision(email, name).optionOpt("language", language);
    return this.executeJson(cmd);
  }

  async userConfirm(user: string): Promise<string> {
    return this.execute(OpCommand.userConfirm(user));
  }

  async userEdit(user: string, name?: string, travelMode?: boolean): Promise<User> {
    let cmd = OpCommand.userEdit(user).optionOpt("name", name);

    if (travelMode !== undefined) {
      cmd = cmd.flagIf("travel-mode", travelMode);
    }

    return this.executeJson(cmd);
  }

  async userSuspend(user: string, deauthorizeDevicesAfter?: number): Promise<string> {
    let cmd = OpCommand.userSuspend(user);

    if (deauthorizeDevicesAfter !== undefined) {
      cmd = cmd.option("deauthorize-devices-after", `${deauthorizeDevicesAfter}s`);
    }

    return this.execute(cmd);
  }

  async userReactivate(user: string): Promise<string> {
    return this.execute(OpCommand.userReactivate(user));
  }

  async userDelete(user: string): Promise<string> {
    return this.execute(OpCommand.userDelete(user));
  }

  // ============================================================================
  // Group Methods
  // ============================================================================

  async groupList(user?: string, vault?: string): Promise<Group[]> {
    const cmd = OpCommand.groupList()
      .optionOpt("user", user)
      .optionOpt("vault", vault);
    return this.executeJson(cmd);
  }

  async groupGet(group: string): Promise<Group> {
    return this.executeJson(OpCommand.groupGet(group));
  }

  async groupCreate(name: string, description?: string): Promise<Group> {
    const cmd = OpCommand.groupCreate(name).optionOpt("description", description);
    return this.executeJson(cmd);
  }

  async groupEdit(group: string, name?: string, description?: string): Promise<Group> {
    const cmd = OpCommand.groupEdit(group)
      .optionOpt("name", name)
      .optionOpt("description", description);
    return this.executeJson(cmd);
  }

  async groupDelete(group: string): Promise<string> {
    return this.execute(OpCommand.groupDelete(group));
  }

  async groupUserList(group: string): Promise<GroupMember[]> {
    return this.executeJson(OpCommand.groupUserList(group));
  }

  async groupUserGrant(group: string, user: string, role?: string): Promise<string> {
    const cmd = OpCommand.groupUserGrant(group, user).optionOpt("role", role);
    return this.execute(cmd);
  }

  async groupUserRevoke(group: string, user: string): Promise<string> {
    return this.execute(OpCommand.groupUserRevoke(group, user));
  }

  // ============================================================================
  // Connect Methods
  // ============================================================================

  async connectServerList(): Promise<ConnectServer[]> {
    return this.executeJson(OpCommand.connectServerList());
  }

  async connectServerGet(server: string): Promise<ConnectServer> {
    return this.executeJson(OpCommand.connectServerGet(server));
  }

  async connectServerCreate(name: string, vaults?: string[]): Promise<ConnectServerCreateResult> {
    const cmd = OpCommand.connectServerCreate(name).optionMulti("vaults", vaults);
    return this.executeJson(cmd);
  }

  async connectServerEdit(server: string, name: string): Promise<ConnectServer> {
    const cmd = OpCommand.connectServerEdit(server).option("name", name);
    return this.executeJson(cmd);
  }

  async connectServerDelete(server: string): Promise<string> {
    return this.execute(OpCommand.connectServerDelete(server));
  }

  async connectTokenList(server: string): Promise<ConnectToken[]> {
    return this.executeJson(OpCommand.connectTokenList(server));
  }

  async connectTokenCreate(server: string, name: string, expiresIn?: string): Promise<string> {
    const cmd = OpCommand.connectTokenCreate(server, name).optionOpt("expires-in", expiresIn);
    return this.execute(cmd);
  }

  async connectTokenEdit(server: string, token: string, name: string): Promise<ConnectToken> {
    const cmd = OpCommand.connectTokenEdit(server, token).option("name", name);
    return this.executeJson(cmd);
  }

  async connectTokenDelete(server: string, token: string): Promise<string> {
    return this.execute(OpCommand.connectTokenDelete(server, token));
  }

  async connectVaultGrant(server: string, vault: string): Promise<string> {
    return this.execute(OpCommand.connectVaultGrant(server, vault));
  }

  async connectVaultRevoke(server: string, vault: string): Promise<string> {
    return this.execute(OpCommand.connectVaultRevoke(server, vault));
  }

  // ============================================================================
  // Service Account Methods
  // ============================================================================

  async serviceAccountCreate(name: string, vaults?: string[], expiresIn?: string): Promise<string> {
    const cmd = OpCommand.serviceAccountCreate(name)
      .optionMulti("vaults", vaults)
      .optionOpt("expires-in", expiresIn);
    return this.execute(cmd);
  }

  async serviceAccountRatelimit(): Promise<RateLimitInfo> {
    return this.executeJson(OpCommand.serviceAccountRatelimit());
  }

  // ============================================================================
  // Events API Methods
  // ============================================================================

  async eventsApiCreate(name: string, expiresIn?: string, features?: string[]): Promise<string> {
    const cmd = OpCommand.eventsApiCreate(name)
      .optionOpt("expires-in", expiresIn)
      .optionMulti("features", features);
    return this.execute(cmd);
  }

  // ============================================================================
  // Secret Methods
  // ============================================================================

  async read(reference: string): Promise<string> {
    if (!reference.startsWith("op://")) {
      throw OpError.invalidSecretReference(reference);
    }

    const cmd = OpCommand.read(reference);
    const output = await this.execute(cmd);
    return output.trim();
  }

  async inject(template: string): Promise<string> {
    const cmd = OpCommand.inject();
    return this.executeWithStdin(cmd, template);
  }

  async run(
    command: string,
    envFile?: string,
    noMasking: boolean = false
  ): Promise<string> {
    // Note: op run reads op:// references from environment variables automatically
    // Build args manually to ensure all flags come before --
    const args: string[] = ["run"];

    // Add flags before --
    if (envFile) {
      args.push("--env-file", envFile);
    }
    if (noMasking) {
      args.push("--no-masking");
    }
    if (this.sessionToken) {
      args.push("--session", this.sessionToken);
    }
    if (this.defaultAccount && !this.serviceAccountToken) {
      args.push("--account", this.defaultAccount);
    }

    // Add -- separator and command
    args.push("--", "sh", "-c", command);

    console.error(`[op-mcp] Executing: ${this.opPath} ${args.join(" ")}`);

    const proc = Bun.spawn([this.opPath, ...args], {
      stdout: "pipe",
      stderr: "pipe",
      env: this.getEnv(),
    });

    const [stdout, stderr, exitCode] = await Promise.all([
      new Response(proc.stdout).text(),
      new Response(proc.stderr).text(),
      proc.exited,
    ]);

    if (exitCode !== 0) {
      console.error(`[op-mcp] Command failed: ${stderr}`);
      throw OpError.fromStderr(stderr);
    }

    console.error(`[op-mcp] Command succeeded, stdout length: ${stdout.length}`);
    return stdout;
  }

  // ============================================================================
  // Utility Methods
  // ============================================================================

  async isAuthenticated(): Promise<boolean> {
    try {
      await this.whoami();
      return true;
    } catch {
      return false;
    }
  }
}
