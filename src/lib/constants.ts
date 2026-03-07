import type { ClientStatus } from "./supabase/types";

// ---- Navigation ----

export interface NavItem {
  label: string;
  href: string;
  icon: string;
}

export const salesRepNav: NavItem[] = [
  { label: "Dashboard", href: "/dashboard/clients", icon: "LayoutDashboard" },
  { label: "New Client", href: "/dashboard/clients/new", icon: "UserPlus" },
  { label: "Settings", href: "/dashboard/settings", icon: "Settings" },
];

export const adminNav: NavItem[] = [
  { label: "Overview", href: "/admin", icon: "LayoutDashboard" },
  { label: "Sales Reps", href: "/admin/sales-reps", icon: "Users" },
  { label: "All Clients", href: "/admin/clients", icon: "ClipboardList" },
  { label: "Pipeline", href: "/admin/pipeline", icon: "GitBranchPlus" },
  { label: "Integrations", href: "/admin/integrations", icon: "Plug" },
  { label: "Settings", href: "/admin/settings", icon: "Settings" },
];

// ---- Status Config ----

export interface StatusConfig {
  label: string;
  color: string;
  bgColor: string;
}

export const statusConfig: Record<ClientStatus, StatusConfig> = {
  new_client: {
    label: "New Client",
    color: "var(--status-new)",
    bgColor: "var(--status-new-bg)",
  },
  payment_pending: {
    label: "Payment Pending",
    color: "var(--status-payment-pending)",
    bgColor: "var(--status-payment-pending-bg)",
  },
  payment_received: {
    label: "Payment Received",
    color: "var(--status-payment-received)",
    bgColor: "var(--status-payment-received-bg)",
  },
  onboarding: {
    label: "Onboarding",
    color: "var(--status-onboarding)",
    bgColor: "var(--status-onboarding-bg)",
  },
  credonit_invited: {
    label: "CredOnIt Invited",
    color: "var(--status-onboarding)",
    bgColor: "var(--status-onboarding-bg)",
  },
  credonit_signup_complete: {
    label: "CredOnIt Signup Complete",
    color: "var(--status-payment-received)",
    bgColor: "var(--status-payment-received-bg)",
  },
  identity_verified: {
    label: "Identity Verified",
    color: "var(--status-payment-received)",
    bgColor: "var(--status-payment-received-bg)",
  },
  first_pull_complete: {
    label: "First Pull Complete",
    color: "var(--status-in-progress)",
    bgColor: "var(--status-in-progress-bg)",
  },
  credit_repair_in_progress: {
    label: "Credit Repair In Progress",
    color: "var(--status-in-progress)",
    bgColor: "var(--status-in-progress-bg)",
  },
  credit_improved: {
    label: "Credit Improved",
    color: "var(--status-improved)",
    bgColor: "var(--status-improved-bg)",
  },
  completed: {
    label: "Completed",
    color: "var(--status-completed)",
    bgColor: "var(--status-completed-bg)",
  },
  cancelled: {
    label: "Cancelled",
    color: "var(--status-cancelled)",
    bgColor: "var(--status-cancelled-bg)",
  },
};

// Ordered pipeline stages for Kanban view (high ticket sales)
export const pipelineStages: ClientStatus[] = [
  "new_client",
  "payment_pending",
  "payment_received",
  "onboarding",
  "credonit_invited",
  "credonit_signup_complete",
  "identity_verified",
  "first_pull_complete",
  "credit_repair_in_progress",
  "credit_improved",
  "completed",
  "cancelled",
];

// Loan officer pipeline (no payment stages)
export const loanOfficerPipelineStages: ClientStatus[] = [
  "new_client",
  "onboarding",
  "credonit_invited",
  "credonit_signup_complete",
  "identity_verified",
  "first_pull_complete",
  "credit_repair_in_progress",
  "credit_improved",
  "completed",
  "cancelled",
];
