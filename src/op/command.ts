/**
 * Command builder for op CLI
 */

export class OpCommand {
  private args: string[] = [];
  private _account?: string;
  private _rawOutput: boolean = false;

  private constructor(subcommand: string) {
    this.args = [subcommand];
  }

  /**
   * Create a new op command with the given subcommand
   */
  static new(subcommand: string): OpCommand {
    return new OpCommand(subcommand);
  }

  /**
   * Set this command to return raw output (no JSON formatting)
   */
  raw(): this {
    this._rawOutput = true;
    return this;
  }

  /**
   * Add a subcommand argument
   */
  subcommand(sub: string): this {
    this.args.push(sub);
    return this;
  }

  /**
   * Add a positional argument
   */
  arg(arg: string): this {
    this.args.push(arg);
    return this;
  }

  /**
   * Add an optional positional argument
   */
  argOpt(arg?: string): this {
    if (arg !== undefined) {
      this.args.push(arg);
    }
    return this;
  }

  /**
   * Add a flag (e.g., --reveal)
   */
  flag(flag: string): this {
    this.args.push(`--${flag}`);
    return this;
  }

  /**
   * Add a flag conditionally
   */
  flagIf(flag: string, condition: boolean): this {
    if (condition) {
      return this.flag(flag);
    }
    return this;
  }

  /**
   * Add an option with a value (e.g., --vault my-vault)
   */
  option(name: string, value: string): this {
    this.args.push(`--${name}`);
    this.args.push(value);
    return this;
  }

  /**
   * Add an option with = syntax (e.g., --generate-password=recipe)
   * Some op CLI options require this format
   */
  optionEqual(name: string, value: string): this {
    this.args.push(`--${name}=${value}`);
    return this;
  }

  /**
   * Add an optional option
   */
  optionOpt(name: string, value?: string): this {
    if (value !== undefined) {
      return this.option(name, value);
    }
    return this;
  }

  /**
   * Add multiple values for an option (each as separate --option value)
   */
  optionMulti(name: string, values?: string[]): this {
    if (values) {
      for (const val of values) {
        this.args.push(`--${name}`);
        this.args.push(val);
      }
    }
    return this;
  }

  /**
   * Set the account to use
   */
  account(account?: string): this {
    this._account = account;
    return this;
  }

  /**
   * Build the args array with JSON output format
   */
  build(): string[] {
    const result = [...this.args];

    // Add JSON format unless raw output is requested
    if (!this._rawOutput) {
      result.push("--format");
      result.push("json");
    }

    // Add account if specified
    if (this._account) {
      result.push("--account");
      result.push(this._account);
    }

    return result;
  }

  /**
   * Check if this command uses raw output
   */
  isRaw(): boolean {
    return this._rawOutput;
  }

  // ============================================================================
  // Auth Commands
  // ============================================================================

  static whoami(): OpCommand {
    return OpCommand.new("whoami");
  }

  static signin(): OpCommand {
    return OpCommand.new("signin").raw();
  }

  static signout(): OpCommand {
    return OpCommand.new("signout").raw();
  }

  // ============================================================================
  // Account Commands
  // ============================================================================

  static accountList(): OpCommand {
    return OpCommand.new("account").subcommand("list");
  }

  static accountGet(account?: string): OpCommand {
    // account get uses --account flag, not a positional arg
    return OpCommand.new("account").subcommand("get").account(account);
  }

  static accountAdd(address: string, email: string): OpCommand {
    return OpCommand.new("account")
      .subcommand("add")
      .option("address", address)
      .option("email", email)
      .raw();
  }

  static accountForget(account: string): OpCommand {
    return OpCommand.new("account").subcommand("forget").arg(account).raw();
  }

  // ============================================================================
  // Vault Commands
  // ============================================================================

  static vaultList(): OpCommand {
    return OpCommand.new("vault").subcommand("list");
  }

  static vaultGet(vault: string): OpCommand {
    return OpCommand.new("vault").subcommand("get").arg(vault);
  }

  static vaultCreate(name: string): OpCommand {
    return OpCommand.new("vault").subcommand("create").arg(name);
  }

  static vaultEdit(vault: string): OpCommand {
    return OpCommand.new("vault").subcommand("edit").arg(vault);
  }

  static vaultDelete(vault: string): OpCommand {
    return OpCommand.new("vault").subcommand("delete").arg(vault).raw();
  }

  static vaultUserList(vault: string): OpCommand {
    return OpCommand.new("vault")
      .subcommand("user")
      .subcommand("list")
      .arg(vault);
  }

  static vaultUserGrant(vault: string, user: string): OpCommand {
    return OpCommand.new("vault")
      .subcommand("user")
      .subcommand("grant")
      .option("vault", vault)
      .option("user", user)
      .raw();
  }

  static vaultUserRevoke(vault: string, user: string): OpCommand {
    return OpCommand.new("vault")
      .subcommand("user")
      .subcommand("revoke")
      .option("vault", vault)
      .option("user", user)
      .raw();
  }

  static vaultGroupList(vault: string): OpCommand {
    return OpCommand.new("vault")
      .subcommand("group")
      .subcommand("list")
      .arg(vault);
  }

  static vaultGroupGrant(vault: string, group: string): OpCommand {
    return OpCommand.new("vault")
      .subcommand("group")
      .subcommand("grant")
      .option("vault", vault)
      .option("group", group)
      .raw();
  }

  static vaultGroupRevoke(vault: string, group: string): OpCommand {
    return OpCommand.new("vault")
      .subcommand("group")
      .subcommand("revoke")
      .option("vault", vault)
      .option("group", group)
      .raw();
  }

  // ============================================================================
  // Item Commands
  // ============================================================================

  static itemList(): OpCommand {
    return OpCommand.new("item").subcommand("list");
  }

  static itemGet(item: string): OpCommand {
    return OpCommand.new("item").subcommand("get").arg(item);
  }

  static itemCreate(category: string, title: string): OpCommand {
    return OpCommand.new("item")
      .subcommand("create")
      .option("category", category)
      .option("title", title);
  }

  static itemEdit(item: string): OpCommand {
    return OpCommand.new("item").subcommand("edit").arg(item);
  }

  static itemDelete(item: string): OpCommand {
    return OpCommand.new("item").subcommand("delete").arg(item).raw();
  }

  static itemMove(item: string, destinationVault: string): OpCommand {
    return OpCommand.new("item")
      .subcommand("move")
      .arg(item)
      .option("destination-vault", destinationVault)
      .raw();
  }

  static itemShare(item: string): OpCommand {
    return OpCommand.new("item").subcommand("share").arg(item).raw();
  }

  static itemTemplateList(): OpCommand {
    return OpCommand.new("item").subcommand("template").subcommand("list");
  }

  static itemTemplateGet(template: string): OpCommand {
    return OpCommand.new("item")
      .subcommand("template")
      .subcommand("get")
      .arg(template);
  }

  // ============================================================================
  // Document Commands
  // ============================================================================

  static documentList(): OpCommand {
    return OpCommand.new("document").subcommand("list");
  }

  static documentGet(document: string): OpCommand {
    return OpCommand.new("document").subcommand("get").arg(document).raw();
  }

  static documentCreate(filePath: string): OpCommand {
    return OpCommand.new("document").subcommand("create").arg(filePath);
  }

  static documentEdit(document: string, filePath: string): OpCommand {
    return OpCommand.new("document")
      .subcommand("edit")
      .arg(document)
      .arg(filePath);
  }

  static documentDelete(document: string): OpCommand {
    return OpCommand.new("document").subcommand("delete").arg(document).raw();
  }

  // ============================================================================
  // User Commands
  // ============================================================================

  static userList(): OpCommand {
    return OpCommand.new("user").subcommand("list");
  }

  static userGet(user: string): OpCommand {
    return OpCommand.new("user").subcommand("get").arg(user);
  }

  static userProvision(email: string, name: string): OpCommand {
    return OpCommand.new("user")
      .subcommand("provision")
      .option("email", email)
      .option("name", name);
  }

  static userConfirm(user: string): OpCommand {
    return OpCommand.new("user").subcommand("confirm").arg(user).raw();
  }

  static userEdit(user: string): OpCommand {
    return OpCommand.new("user").subcommand("edit").arg(user);
  }

  static userSuspend(user: string): OpCommand {
    return OpCommand.new("user").subcommand("suspend").arg(user).raw();
  }

  static userReactivate(user: string): OpCommand {
    return OpCommand.new("user").subcommand("reactivate").arg(user).raw();
  }

  static userDelete(user: string): OpCommand {
    return OpCommand.new("user").subcommand("delete").arg(user).raw();
  }

  // ============================================================================
  // Group Commands
  // ============================================================================

  static groupList(): OpCommand {
    return OpCommand.new("group").subcommand("list");
  }

  static groupGet(group: string): OpCommand {
    return OpCommand.new("group").subcommand("get").arg(group);
  }

  static groupCreate(name: string): OpCommand {
    return OpCommand.new("group").subcommand("create").arg(name);
  }

  static groupEdit(group: string): OpCommand {
    return OpCommand.new("group").subcommand("edit").arg(group);
  }

  static groupDelete(group: string): OpCommand {
    return OpCommand.new("group").subcommand("delete").arg(group).raw();
  }

  static groupUserList(group: string): OpCommand {
    return OpCommand.new("group")
      .subcommand("user")
      .subcommand("list")
      .arg(group);
  }

  static groupUserGrant(group: string, user: string): OpCommand {
    return OpCommand.new("group")
      .subcommand("user")
      .subcommand("grant")
      .option("group", group)
      .option("user", user)
      .raw();
  }

  static groupUserRevoke(group: string, user: string): OpCommand {
    return OpCommand.new("group")
      .subcommand("user")
      .subcommand("revoke")
      .option("group", group)
      .option("user", user)
      .raw();
  }

  // ============================================================================
  // Connect Commands
  // ============================================================================

  static connectServerList(): OpCommand {
    return OpCommand.new("connect").subcommand("server").subcommand("list");
  }

  static connectServerGet(server: string): OpCommand {
    return OpCommand.new("connect")
      .subcommand("server")
      .subcommand("get")
      .arg(server);
  }

  static connectServerCreate(name: string): OpCommand {
    return OpCommand.new("connect")
      .subcommand("server")
      .subcommand("create")
      .arg(name);
  }

  static connectServerEdit(server: string): OpCommand {
    return OpCommand.new("connect")
      .subcommand("server")
      .subcommand("edit")
      .arg(server);
  }

  static connectServerDelete(server: string): OpCommand {
    return OpCommand.new("connect")
      .subcommand("server")
      .subcommand("delete")
      .arg(server)
      .raw();
  }

  static connectTokenList(server: string): OpCommand {
    return OpCommand.new("connect")
      .subcommand("token")
      .subcommand("list")
      .option("server", server);
  }

  static connectTokenCreate(server: string, name: string): OpCommand {
    return OpCommand.new("connect")
      .subcommand("token")
      .subcommand("create")
      .arg(name)
      .option("server", server)
      .raw();
  }

  static connectTokenEdit(server: string, token: string): OpCommand {
    return OpCommand.new("connect")
      .subcommand("token")
      .subcommand("edit")
      .arg(token)
      .option("server", server);
  }

  static connectTokenDelete(server: string, token: string): OpCommand {
    return OpCommand.new("connect")
      .subcommand("token")
      .subcommand("delete")
      .arg(token)
      .option("server", server)
      .raw();
  }

  static connectVaultGrant(server: string, vault: string): OpCommand {
    return OpCommand.new("connect")
      .subcommand("vault")
      .subcommand("grant")
      .option("server", server)
      .option("vault", vault)
      .raw();
  }

  static connectVaultRevoke(server: string, vault: string): OpCommand {
    return OpCommand.new("connect")
      .subcommand("vault")
      .subcommand("revoke")
      .option("server", server)
      .option("vault", vault)
      .raw();
  }

  // ============================================================================
  // Service Account Commands
  // ============================================================================

  static serviceAccountCreate(name: string): OpCommand {
    return OpCommand.new("service-account").subcommand("create").arg(name).raw();
  }

  static serviceAccountRatelimit(): OpCommand {
    return OpCommand.new("service-account").subcommand("ratelimit");
  }

  // ============================================================================
  // Events API Commands
  // ============================================================================

  static eventsApiCreate(name: string): OpCommand {
    return OpCommand.new("events-api").subcommand("create").arg(name).raw();
  }

  // ============================================================================
  // Secret Commands
  // ============================================================================

  static read(reference: string): OpCommand {
    return OpCommand.new("read").arg(reference).raw();
  }

  static inject(): OpCommand {
    return OpCommand.new("inject").raw();
  }

  static run(): OpCommand {
    return OpCommand.new("run").raw();
  }
}
