/**
 * Error types for op CLI operations
 */

export type OpErrorCode =
  | "NotFound"
  | "NotSignedIn"
  | "VaultNotFound"
  | "ItemNotFound"
  | "AccountNotFound"
  | "UserNotFound"
  | "GroupNotFound"
  | "DocumentNotFound"
  | "ConnectServerNotFound"
  | "InvalidSecretReference"
  | "PermissionDenied"
  | "RateLimitExceeded"
  | "FeatureNotAvailable"
  | "CliError"
  | "ParseError"
  | "IoError";

export class OpError extends Error {
  constructor(
    public readonly code: OpErrorCode,
    message: string
  ) {
    super(message);
    this.name = "OpError";
  }

  static notFound(): OpError {
    return new OpError(
      "NotFound",
      "1Password CLI (op) not found. Please install it from https://1password.com/downloads/command-line/"
    );
  }

  static notSignedIn(): OpError {
    return new OpError(
      "NotSignedIn",
      "Not signed in to 1Password. Please sign in using the 1Password app or run `op signin`"
    );
  }

  static vaultNotFound(details: string): OpError {
    return new OpError("VaultNotFound", `Vault not found: ${details}`);
  }

  static itemNotFound(details: string): OpError {
    return new OpError("ItemNotFound", `Item not found: ${details}`);
  }

  static accountNotFound(details: string): OpError {
    return new OpError("AccountNotFound", `Account not found: ${details}`);
  }

  static userNotFound(details: string): OpError {
    return new OpError("UserNotFound", `User not found: ${details}`);
  }

  static groupNotFound(details: string): OpError {
    return new OpError("GroupNotFound", `Group not found: ${details}`);
  }

  static documentNotFound(details: string): OpError {
    return new OpError("DocumentNotFound", `Document not found: ${details}`);
  }

  static connectServerNotFound(details: string): OpError {
    return new OpError(
      "ConnectServerNotFound",
      `Connect server not found: ${details}`
    );
  }

  static invalidSecretReference(reference: string): OpError {
    return new OpError(
      "InvalidSecretReference",
      `Invalid secret reference: ${reference}. Expected format: op://vault/item/field`
    );
  }

  static permissionDenied(details: string): OpError {
    return new OpError("PermissionDenied", `Permission denied: ${details}`);
  }

  static rateLimitExceeded(): OpError {
    return new OpError(
      "RateLimitExceeded",
      "Rate limit exceeded. Please wait before making more requests."
    );
  }

  static featureNotAvailable(details: string): OpError {
    return new OpError("FeatureNotAvailable", `Feature not available: ${details}`);
  }

  static cliError(stderr: string): OpError {
    return new OpError("CliError", `1Password CLI error: ${stderr}`);
  }

  static parseError(details: string): OpError {
    return new OpError("ParseError", `Failed to parse op CLI output: ${details}`);
  }

  static ioError(details: string): OpError {
    return new OpError("IoError", `IO error: ${details}`);
  }

  /**
   * Parse stderr output from op CLI and return the appropriate OpError
   */
  static fromStderr(stderr: string): OpError {
    const stderrLower = stderr.toLowerCase();

    if (
      stderrLower.includes("not signed in") ||
      stderrLower.includes("sign in") ||
      stderrLower.includes("authorization") ||
      stderrLower.includes("session expired")
    ) {
      return OpError.notSignedIn();
    }

    if (
      stderrLower.includes("isn't a vault") ||
      (stderrLower.includes("vault") && stderrLower.includes("not found"))
    ) {
      return OpError.vaultNotFound(stderr);
    }

    if (
      stderrLower.includes("isn't an item") ||
      (stderrLower.includes("item") && stderrLower.includes("not found")) ||
      stderrLower.includes("no item found")
    ) {
      return OpError.itemNotFound(stderr);
    }

    if (
      stderrLower.includes("isn't a user") ||
      (stderrLower.includes("user") && stderrLower.includes("not found"))
    ) {
      return OpError.userNotFound(stderr);
    }

    if (
      stderrLower.includes("isn't a group") ||
      (stderrLower.includes("group") && stderrLower.includes("not found"))
    ) {
      return OpError.groupNotFound(stderr);
    }

    if (
      stderrLower.includes("isn't a document") ||
      (stderrLower.includes("document") && stderrLower.includes("not found"))
    ) {
      return OpError.documentNotFound(stderr);
    }

    if (
      stderrLower.includes("connect server") &&
      (stderrLower.includes("not found") || stderrLower.includes("isn't"))
    ) {
      return OpError.connectServerNotFound(stderr);
    }

    if (
      stderrLower.includes("permission denied") ||
      stderrLower.includes("access denied") ||
      stderrLower.includes("not authorized")
    ) {
      return OpError.permissionDenied(stderr);
    }

    if (
      stderrLower.includes("rate limit") ||
      stderrLower.includes("too many requests")
    ) {
      return OpError.rateLimitExceeded();
    }

    if (
      stderrLower.includes("not available") ||
      stderrLower.includes("upgrade") ||
      stderrLower.includes("requires")
    ) {
      return OpError.featureNotAvailable(stderr);
    }

    return OpError.cliError(stderr);
  }
}
