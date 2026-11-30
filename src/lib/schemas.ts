import { z } from "zod";

export const GrantSchema = z.object({
  id: z.number().int(),
  title: z.string(),
  title_pt: z.string().optional().default(""),
  organization: z.string(),
  country: z.string(),
  funding_amount: z.string(),
  deadline: z.string(),
  call_status: z.string().optional().default("rolling"),
  verification_status: z
    .string()
    .optional()
    .default("verified_official_source"),
  last_verified_at: z.string().optional().default("2026-11-30"),
  eligibility_notes: z.string().optional().default(""),
  description: z.string(),
  summary_pt: z.string().optional().default(""),
  source_url: z.string(),
  created_at: z.string(),
});

export type Grant = z.infer<typeof GrantSchema>;

export const GrantsListResponseSchema = z.object({
  count: z.number().int().nonnegative(),
  grants: z.array(GrantSchema),
});

export type GrantsListResponse = z.infer<typeof GrantsListResponseSchema>;

export const IngestUrlInputSchema = z.object({
  url: z
    .string()
    .trim()
    .min(8, "Informe uma URL válida.")
    .max(2048, "A URL excede o limite de 2048 caracteres.")
    .url("Informe uma URL pública válida (http:// ou https://).")
    .refine(
      (value) => /^https?:\/\//i.test(value),
      "A URL deve começar com http:// ou https://.",
    ),
});

export type IngestUrlInput = z.infer<typeof IngestUrlInputSchema>;

export const IngestUrlResponseSchema = z.object({
  message: z.string(),
  grant: GrantSchema,
});

export type IngestUrlResponse = z.infer<typeof IngestUrlResponseSchema>;

export const UpdateGrantInputSchema = z.object({
  title: z.string().max(240).optional(),
  title_pt: z.string().max(240).optional(),
  organization: z.string().max(180).optional(),
  country: z.string().max(120).optional(),
  funding_amount: z.string().max(120).optional(),
  deadline: z.string().max(120).optional(),
  call_status: z.string().max(40).optional(),
  verification_status: z.string().max(60).optional(),
  last_verified_at: z.string().max(40).optional(),
  eligibility_notes: z.string().max(800).optional(),
  description: z.string().max(1600).optional(),
  summary_pt: z.string().max(1600).optional(),
  source_url: z.string().max(2048).optional(),
});

export type UpdateGrantInput = z.infer<typeof UpdateGrantInputSchema>;

export const UpdateGrantResponseSchema = z.object({
  grant: GrantSchema,
});

export type UpdateGrantResponse = z.infer<typeof UpdateGrantResponseSchema>;

export const MatchRequestSchema = z.object({
  organization_name: z
    .string()
    .trim()
    .max(180, "O nome da organização deve ter no máximo 180 caracteres.")
    .optional()
    .default(""),
  ong_profile: z
    .string()
    .trim()
    .min(15, "Descreva a organização ou projeto com pelo menos 15 caracteres.")
    .max(4000, "A descrição deve ter no máximo 4000 caracteres."),
  whatsapp_phone: z
    .string()
    .trim()
    .max(30, "O telefone/WhatsApp deve ter no máximo 30 caracteres.")
    .optional()
    .default(""),
  lgpd_consent: z.boolean().optional().default(false),
});

export type MatchRequest = z.input<typeof MatchRequestSchema>;
export type MatchRequestParsed = z.output<typeof MatchRequestSchema>;

export const NotificationSchema = z.object({
  status: z.string(),
  phone: z.string(),
  detail: z.string(),
});

export type NotificationResult = z.infer<typeof NotificationSchema>;

export const ScoreBreakdownItemSchema = z.object({
  criterion: z.string(),
  label: z.string(),
  score: z.number().int().min(0),
  max_score: z.number().int().positive(),
  justification: z.string(),
});

export type ScoreBreakdownItem = z.infer<typeof ScoreBreakdownItemSchema>;

export const AlternativeGrantSchema = z.object({
  grant_id: z.number().int(),
  title: z.string(),
  organization: z.string(),
  funding_amount: z.string(),
  deadline: z.string().optional().default(""),
  estimated_score: z.number().int().min(0).max(100),
  reason_pt: z.string(),
});

export type AlternativeGrant = z.infer<typeof AlternativeGrantSchema>;

export const MatchResponseSchema = z.object({
  proposal_id: z.number().int(),
  organization_name: z.string().optional().default(""),
  proposal_status: z.string().optional().default("draft"),
  match_score: z.number().int().min(0).max(100),
  match_reasoning_pt: z.string(),
  score_breakdown: z.array(ScoreBreakdownItemSchema).optional().default([]),
  met_requirements: z.array(z.string()).optional().default([]),
  unmet_requirements: z.array(z.string()).optional().default([]),
  missing_information: z.array(z.string()).optional().default([]),
  ineligibility_risks: z.array(z.string()).optional().default([]),
  alternative_grants: z.array(AlternativeGrantSchema).optional().default([]),
  ai_mode: z.string(),
  matched_grant: GrantSchema,
  generated_proposal_en: z.string(),
  generated_proposal_pt: z.string().optional().default(""),
  notification: NotificationSchema,
  created_at: z.string(),
});

export type MatchResponse = z.infer<typeof MatchResponseSchema>;

export const ProposalSummarySchema = z.object({
  id: z.number().int(),
  organization_name: z.string().optional().default(""),
  ong_profile: z.string(),
  grant_id: z.number().int().nullable(),
  match_score: z.number().int().min(0).max(100),
  generated_proposal_en: z.string(),
  generated_proposal_pt: z.string().optional().default(""),
  proposal_status: z.string().optional().default("draft"),
  analysis_json: z.string().optional().default("{}"),
  phone_notified: z.string().default(""),
  notification_status: z.string(),
  created_at: z.string(),
  grant_title: z.string().nullable().optional(),
  grant_organization: z.string().nullable().optional(),
});

export type ProposalSummary = z.infer<typeof ProposalSummarySchema>;

export const ProposalsListResponseSchema = z.object({
  count: z.number().int().nonnegative(),
  proposals: z.array(ProposalSummarySchema),
});

export type ProposalsListResponse = z.infer<typeof ProposalsListResponseSchema>;

export const UpdateProposalInputSchema = z.object({
  organization_name: z.string().max(180).optional(),
  generated_proposal_en: z.string().min(20).max(40000).optional(),
  generated_proposal_pt: z.string().max(40000).optional(),
  proposal_status: z
    .enum(["draft", "community_review", "ready_to_submit"])
    .optional(),
});

export type UpdateProposalInput = z.infer<typeof UpdateProposalInputSchema>;

export const UpdateProposalResponseSchema = z.object({
  proposal: ProposalSummarySchema,
});

export type UpdateProposalResponse = z.infer<
  typeof UpdateProposalResponseSchema
>;

export const DeleteProposalResponseSchema = z.object({
  deleted: z.boolean(),
  id: z.number().int(),
});

export type DeleteProposalResponse = z.infer<
  typeof DeleteProposalResponseSchema
>;

export const DeleteGrantResponseSchema = z.object({
  deleted: z.boolean(),
  id: z.number().int(),
});

export type DeleteGrantResponse = z.infer<typeof DeleteGrantResponseSchema>;

export const HealthResponseSchema = z.object({
  status: z.string(),
  service: z.string(),
  version: z.string(),
  integrations: z.object({
    neon_postgresql: z
      .object({
        connected: z.boolean(),
        provider: z.string(),
        status: z.string(),
        grants_count: z.number().int().nonnegative().optional(),
        detail: z.string().optional(),
      })
      .passthrough(),
    firecrawl_v2: z
      .object({
        configured: z.boolean(),
        status: z.string(),
      })
      .passthrough(),
    gemini_ai: z
      .object({
        configured: z.boolean(),
        model: z.string(),
        status: z.string(),
      })
      .passthrough(),
    nvoip_v3: z
      .object({
        configured: z.boolean(),
        status: z.string(),
      })
      .passthrough(),
  }),
});

export type HealthResponse = z.infer<typeof HealthResponseSchema>;
