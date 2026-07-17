import { z } from "zod";

export const fundStatusSchema = z.enum(["draft", "active", "paused", "completed", "cancelled", "archived"]);
export const visibilitySchema = z.enum(["public", "unlisted", "private"]);
export const transactionTypeSchema = z.enum(["contribution", "withdrawal", "expense", "adjustment", "refund"]);
export const transactionStatusSchema = z.enum(["pending", "confirmed", "rejected", "reversed"]);

export const settingSchema = z.object({
  key: z.string(),
  value: z.string(),
  description: z.string().optional().default(""),
  is_public: z.boolean()
});

export const contributorSchema = z.object({
  id: z.string(),
  display_name: z.string(),
  public_alias: z.string().optional().nullable(),
  contributor_type: z.string(),
  privacy_mode: z.enum(["full_name", "alias", "anonymous"]),
  active: z.boolean(),
  created_at: z.string()
});

export const fundSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  short_description: z.string(),
  description: z.string().optional().default(""),
  goal_amount_lak: z.number().int().nonnegative(),
  starting_amount_lak: z.number().int().nonnegative(),
  start_date: z.string(),
  target_date: z.string().optional().nullable(),
  status: fundStatusSchema,
  visibility: visibilitySchema,
  cover_image_url: z.string().url().optional().nullable(),
  show_contributors: z.boolean(),
  show_leaderboard: z.boolean(),
  show_transactions: z.boolean(),
  owner_display_name: z.string().optional().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
  summary: z
    .object({
      confirmed_contributions: z.number(),
      confirmed_outflows: z.number(),
      current_amount: z.number(),
      remaining_amount: z.number(),
      progress_percent: z.number(),
      progress_bar_percent: z.number(),
      contributor_count: z.number(),
      confirmed_transaction_count: z.number(),
      average_contribution: z.number(),
      largest_contribution: z.number(),
      last_contribution_at: z.string().nullable(),
      days_remaining: z.number().nullable(),
      monthly_total: z.number()
    })
    .optional()
});

export const transactionSchema = z.object({
  id: z.string(),
  fund_id: z.string(),
  transaction_date: z.string(),
  type: transactionTypeSchema,
  amount_lak: z.number().int().positive(),
  contributor_id: z.string().optional().nullable(),
  public_display_name: z.string().optional().nullable(),
  payment_method: z.string().optional().nullable(),
  public_reference: z.string().optional().nullable(),
  note_public: z.string().optional().nullable(),
  status: transactionStatusSchema,
  related_transaction_id: z.string().optional().nullable(),
  created_by: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
  contributor_public_name: z.string().optional()
});

export const milestoneSchema = z.object({
  id: z.string(),
  fund_id: z.string(),
  title: z.string(),
  target_amount_lak: z.number().int().nonnegative().optional().nullable(),
  target_date: z.string().optional().nullable(),
  status: z.enum(["planned", "achieved", "missed", "cancelled"]),
  description: z.string().optional().nullable(),
  achieved_at: z.string().optional().nullable(),
  sort_order: z.number().int()
});

export const announcementSchema = z.object({
  id: z.string(),
  fund_id: z.string(),
  title: z.string(),
  content: z.string(),
  published: z.boolean(),
  published_at: z.string().optional().nullable(),
  created_at: z.string()
});

export const summarySchema = z.object({
  activeFundCount: z.number(),
  completedFundCount: z.number(),
  totalGoalAmountLak: z.number(),
  totalCollectedAmountLak: z.number(),
  contributorCount: z.number(),
  lastSyncAt: z.string()
});

export const apiEnvelopeSchema = <T extends z.ZodTypeAny>(data: T) =>
  z.object({
    success: z.boolean(),
    generatedAt: z.string(),
    cacheSeconds: z.number(),
    data,
    requestId: z.string().optional()
  });

export const adminContributorSchema = z.object({
  id: z.string(),
  display_name: z.string(),
  public_alias: z.string().nullable(),
  privacy_mode: z.enum(["full_name", "alias", "anonymous"])
});

export const apiErrorSchema = z.object({
  success: z.literal(false),
  error: z.object({ code: z.string().optional(), message: z.string().optional() }),
  requestId: z.string().optional()
});

export type Fund = z.infer<typeof fundSchema>;
export type Transaction = z.infer<typeof transactionSchema>;
export type Contributor = z.infer<typeof contributorSchema>;
export type Announcement = z.infer<typeof announcementSchema>;
export type Milestone = z.infer<typeof milestoneSchema>;
export type Setting = z.infer<typeof settingSchema>;
export type AdminContributor = z.infer<typeof adminContributorSchema>;

export interface NewTransactionInput {
  fund_id: string;
  type: z.infer<typeof transactionTypeSchema>;
  transaction_date: string;
  amount_lak: number;
  contributor_id?: string;
  payment_method?: "cash" | "bank_transfer" | "qr" | "other";
  public_reference?: string;
  note_public?: string;
  note_private?: string;
}
