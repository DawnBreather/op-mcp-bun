/**
 * Types representing op CLI JSON output
 */

// ============================================================================
// Core Types
// ============================================================================

/** User info returned by `op whoami` */
export interface WhoAmI {
  accountUuid: string;
  url: string;
  email: string;
  user_uuid: string;
}

/** Account info returned by `op account list` */
export interface Account {
  url: string;
  email: string;
  user_uuid: string;
  account_uuid: string;
  shorthand?: string;
}

/** Detailed account info returned by `op account get` */
export interface AccountDetails {
  id: string;
  name: string;
  domain: string;
  type?: string;
  state?: string;
  created_at?: string;
}

// ============================================================================
// Vault Types
// ============================================================================

/** Vault info returned by `op vault list` and `op vault get` */
export interface Vault {
  id: string;
  name: string;
  description?: string;
  items?: number;
  type?: string;
  created_at?: string;
  updated_at?: string;
}

/** Reference to a vault (embedded in items) */
export interface VaultReference {
  id: string;
  name?: string;
}

/** User access to a vault */
export interface VaultUserAccess {
  id: string;
  name?: string;
  email?: string;
  type?: string;
  permissions?: string[];
  state?: string;
}

/** Group access to a vault */
export interface VaultGroupAccess {
  id: string;
  name?: string;
  description?: string;
  permissions?: string[];
  state?: string;
}

// ============================================================================
// Item Types
// ============================================================================

/** Item summary returned by `op item list` */
export interface ItemSummary {
  id: string;
  title: string;
  category: string;
  vault?: VaultReference;
  tags?: string[];
  created_at?: string;
  updated_at?: string;
  favorite?: boolean;
  version?: number;
  urls?: Url[];
}

/** URL associated with an item */
export interface Url {
  label?: string;
  primary?: boolean;
  href: string;
}

/** Full item details returned by `op item get` */
export interface Item {
  id: string;
  title: string;
  category: string;
  vault?: VaultReference;
  tags?: string[];
  fields?: Field[];
  sections?: Section[];
  created_at?: string;
  updated_at?: string;
  favorite?: boolean;
  version?: number;
  urls?: Url[];
  additional_information?: string;
}

/** Field within an item */
export interface Field {
  id: string;
  type: string;
  label?: string;
  value?: string;
  reference?: string;
  purpose?: string;
  section?: SectionReference;
  password_details?: PasswordDetails;
}

/** Reference to a section */
export interface SectionReference {
  id: string;
  label?: string;
}

/** Section within an item */
export interface Section {
  id: string;
  label?: string;
}

/** Password details */
export interface PasswordDetails {
  strength?: string;
  history?: PasswordHistory[];
}

/** Password history entry */
export interface PasswordHistory {
  value?: string;
  time?: number;
}

/** Item template info */
export interface ItemTemplate {
  uuid?: string;
  name: string;
  fields?: TemplateField[];
}

/** Template field definition */
export interface TemplateField {
  id: string;
  type: string;
  label?: string;
  purpose?: string;
  section?: SectionReference;
}

// ============================================================================
// Document Types
// ============================================================================

/** Document summary returned by `op document list` */
export interface DocumentSummary {
  id: string;
  title: string;
  vault?: VaultReference;
  created_at?: string;
  updated_at?: string;
  version?: number;
  filename?: string;
}

/** Full document details (metadata) */
export interface Document {
  id?: string;
  uuid?: string;
  title?: string;
  vault?: VaultReference;
  vaultUuid?: string;
  tags?: string[];
  created_at?: string;
  createdAt?: string;
  updated_at?: string;
  updatedAt?: string;
  version?: number;
  files?: DocumentFile[];
}

/** File within a document */
export interface DocumentFile {
  id?: string;
  name?: string;
  size?: number;
  content_type?: string;
}

// ============================================================================
// User Types
// ============================================================================

/** User info returned by `op user list` and `op user get` */
export interface User {
  id: string;
  name?: string;
  email: string;
  type?: string;
  state?: string;
  role?: string;
  created_at?: string;
  updated_at?: string;
  last_auth_at?: string;
}

/** User in a group listing */
export interface GroupMember {
  id: string;
  name?: string;
  email?: string;
  role?: string;
  state?: string;
}

// ============================================================================
// Group Types
// ============================================================================

/** Group info returned by `op group list` and `op group get` */
export interface Group {
  id: string;
  name: string;
  description?: string;
  state?: string;
  created_at?: string;
  updated_at?: string;
  permissions?: string[];
}

// ============================================================================
// Connect Types
// ============================================================================

/** Connect server info */
export interface ConnectServer {
  id: string;
  name: string;
  state?: string;
  created_at?: string;
  vaults?: VaultReference[];
}

/** Connect token info */
export interface ConnectToken {
  id: string;
  name: string;
  state?: string;
  created_at?: string;
  expires_at?: string;
  token?: string;
}

/** Connect server creation result */
export interface ConnectServerCreateResult {
  id: string;
  name: string;
  credentials?: string;
  token?: string;
}

// ============================================================================
// Service Account Types
// ============================================================================

/** Service account rate limit info */
export interface RateLimitInfo {
  requestsRemaining?: number;
  requestsLimit?: number;
  resetAt?: string;
}

// ============================================================================
// Utility Types
// ============================================================================

/** Op CLI version info */
export interface VersionInfo {
  version: string;
  build?: string;
}

/** Generic reference type used in many places */
export interface Reference {
  id: string;
  name?: string;
}
