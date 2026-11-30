"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  Copy,
  Download,
  Edit3,
  ExternalLink,
  Eye,
  FileDown,
  FileText,
  Globe2,
  History,
  Loader2,
  MessageSquare,
  Plus,
  PlusCircle,
  Radar,
  Recycle,
  RefreshCw,
  Save,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  Trees,
  Volume2,
  VolumeX,
  Waves,
  WifiOff,
  X,
} from "lucide-react";

import {
  ApiError,
  deleteGrant,
  deleteProposal,
  getGrants,
  getHealth,
  getProposals,
  matchOrganization,
  updateGrant,
  updateProposal,
} from "@/lib/api";
import {
  MatchRequestSchema,
  type Grant,
  type HealthResponse,
  type MatchResponse,
  type ProposalSummary,
} from "@/lib/schemas";
import { BrandMark } from "./BrandMark";
import { BrazilGlobeSvg } from "./BrazilGlobeSvg";
import { ExplainableMatchPanel } from "./ExplainableMatchPanel";
import { IngestModal } from "./IngestModal";
import { MatchScoreRing } from "./MatchScoreRing";
import { PrivacyPolicyModal } from "./PrivacyPolicyModal";
import {
  compileDiagnosisToProfile,
  EMPTY_DIAGNOSIS_DATA,
  PRESET_DIAGNOSIS_DATA,
  StructuredDiagnosisBuilder,
  type StructuredDiagnosisData,
} from "./StructuredDiagnosisBuilder";

const INITIAL_SEED_GRANTS: Grant[] = [
  {
    id: 6,
    title: "Marine Protected Areas & Coastal Livelihoods Grant Programme",
    title_pt: "Programa para Áreas Marinhas Protegidas e Meios de Vida Costeiros",
    organization: "Blue Action Fund",
    country: "Germany (Zonas Costeiras Tropicais / América Latina)",
    funding_amount: "€200,000 – €1,500,000",
    deadline: "Chamadas Temáticas Periódicas (Calls for Proposals)",
    call_status: "periodic_calls",
    verification_status: "verified_official_source",
    last_verified_at: "2026-11-30",
    eligibility_notes:
      "ONGs nacionais ou internacionais consolidadas (frequentemente em consórcio com associações comunitárias locais de pescadores e marisqueiras). Exige experiência comprovada com orçamentos de médio/grande porte e salvaguardas padrão KfW/BMZ.",
    description:
      "Co-finances NGO-led marine and coastal conservation projects that strengthen marine protected areas, restore mangroves and coral reefs, and improve sustainable livelihoods for coastal fishing communities.",
    summary_pt:
      "Cofinancia projetos estruturantes de conservação marinha e costeira liderados por ONGs que fortalecem áreas marinhas protegidas, restauram manguezais e promovem geração de renda sustentável para comunidades pesqueiras tradicionais.",
    source_url: "https://www.blueactionfund.org/",
    created_at: "2026-01-01T00:00:00Z",
  },
  {
    id: 5,
    title: "Conservation Action Fund for Threatened Tropical Forests",
    title_pt: "Fundo de Ação para Conservação de Florestas Tropicais Ameaçadas",
    organization: "Rainforest Trust",
    country: "United States (Regiões Tropicais / Amazônia & Mata Atlântica)",
    funding_amount: "US$ 25,000 – US$ 150,000+",
    deadline: "Fluxo Contínuo (Ciclos Trimestrais de Avaliação de Concept Notes)",
    call_status: "rolling",
    verification_status: "verified_official_source",
    last_verified_at: "2026-11-30",
    eligibility_notes:
      "ONGs de conservação legalmente registradas no Brasil e associações indígenas/comunitárias com gestão financeira auditável. O projeto deve criar ou expandir áreas protegidas formais ou reservas comunitárias.",
    description:
      "Partners with local conservation NGOs and Indigenous associations in the Amazon and Atlantic Forest to establish protected areas, halt deforestation, and foster sustainable agroforestry and standing-forest bioeconomy.",
    summary_pt:
      "Atua em parceria com ONGs de conservação locais e associações indígenas na Amazônia e Mata Atlântica para criar ou expandir áreas protegidas, conter o desmatamento e proteger habitats críticos de espécies ameaçadas.",
    source_url: "https://www.rainforesttrust.org/",
    created_at: "2026-01-01T00:00:00Z",
  },
  {
    id: 4,
    title: "Rufford Small Grants for Nature Conservation",
    title_pt: "Pequenos Apoios Rufford para Conservação da Natureza",
    organization: "The Rufford Foundation",
    country: "United Kingdom (Países em Desenvolvimento / Brasil Elegível)",
    funding_amount: "£6,000 – £15,000 (~US$ 7,500 – US$ 19,000)",
    deadline: "Fluxo Contínuo (Inscrições Abertas o Ano Todo)",
    call_status: "open",
    verification_status: "verified_official_source",
    last_verified_at: "2026-11-30",
    eligibility_notes:
      "Pesquisadores de campo, conservacionistas e líderes de projetos comunitários em países em desenvolvimento (incluindo todos os biomas brasileiros). Exige trabalho prático de conservação in situ, duração mínima de 12 meses e 3 referências.",
    description:
      "Small grants for early-stage and community-based nature conservation projects in developing countries, including Atlantic Forest and Amazon biodiversity monitoring, native species recovery, and environmental education.",
    summary_pt:
      "Subsídios com inscrições abertas o ano todo para projetos comunitários e práticos de conservação da natureza em países em desenvolvimento, incluindo monitoramento da biodiversidade na Mata Atlântica, Cerrado e Amazônia.",
    source_url: "https://www.rufford.org/",
    created_at: "2026-01-01T00:00:00Z",
  },
  {
    id: 3,
    title: "Frontline Communities & Indigenous Climate Leadership Fund",
    title_pt: "Fundo para Comunidades na Linha de Frente e Liderança Climática Indígena",
    organization: "Climate Justice Resilience Fund",
    country: "United States (Global South Focus)",
    funding_amount: "US$ 50,000 – US$ 250,000",
    deadline: "Chamadas Periódicas e Parcerias Estratégicas",
    call_status: "periodic_calls",
    verification_status: "verified_official_source",
    last_verified_at: "2026-11-30",
    eligibility_notes:
      "Organizações e redes lideradas por mulheres, jovens e povos indígenas na linha de frente da crise climática com histórico de gestão comunitária e foco em adaptação ou justiça climática.",
    description:
      "Supports women, youth, and Indigenous Peoples on the frontlines of the climate crisis to design and scale community-led climate resilience, agroecology, and adaptive livelihoods in vulnerable biomes.",
    summary_pt:
      "Apoia mulheres, jovens e povos indígenas na linha de frente da crise climática para estruturar e expandir projetos comunitários de resiliência climática, agroecologia e meios de subsistência adaptativos em biomas vulneráveis.",
    source_url: "https://www.cjrfund.org/",
    created_at: "2026-01-01T00:00:00Z",
  },
  {
    id: 2,
    title: "Community-Based Climate Adaptation & Circular Economy Programme (SGP)",
    title_pt: "Programa de Pequenos Projetos (PPP-ECOS / UNDP GEF SGP Brasil)",
    organization: "UNDP GEF Small Grants Programme",
    country: "United Nations (Programa Brasil)",
    funding_amount: "Up to US$ 50,000",
    deadline: "Chamadas Periódicas Nacionais (Editais PPP-ECOS / PNUD)",
    call_status: "periodic_calls",
    verification_status: "verified_official_source",
    last_verified_at: "2026-11-30",
    eligibility_notes:
      "Organizações da sociedade civil brasileiras sem fins lucrativos (associações comunitárias, cooperativas de catadores e extrativistas, ONGs locais) legalmente constituídas no Brasil com CNPJ ativo.",
    description:
      "Non-reimbursable financial and technical support directly to civil society organizations, waste-picker cooperatives, and rural associations in Brazil for biodiversity conservation, sustainable land management, and circular economy.",
    summary_pt:
      "Apoio financeiro não reembolsável e assistência técnica direta para organizações da sociedade civil, cooperativas de catadores e associações rurais no Brasil voltados à conservação da biodiversidade, manejo sustentável do solo e economia circular.",
    source_url: "https://sgp.undp.org/",
    created_at: "2026-01-01T00:00:00Z",
  },
  {
    id: 1,
    title: "Grassroots Environmental Justice & Coastal Resilience Grant",
    title_pt: "Programa de Justiça Ambiental Comunitária e Resiliência Costeira",
    organization: "Global Greengrants Fund",
    country: "United States (Global / Latin America Advisory Board)",
    funding_amount: "US$ 5,000 – US$ 25,000",
    deadline: "Fluxo Contínuo (Ciclos Trimestrais via Conselheiros Regionais)",
    call_status: "rolling",
    verification_status: "verified_official_source",
    last_verified_at: "2026-11-30",
    eligibility_notes:
      "Organizações comunitárias de base, associações locais, grupos de pescadores artesanais, mulheres e povos tradicionais na América Latina. Opera principalmente por indicação da rede de conselheiros locais (Advisory Board).",
    description:
      "Direct, flexible small-grant funding for grassroots community groups, artisanal fishers, and local NGOs in Latin America working on coastal ecosystem restoration, mangrove conservation, climate adaptation, and environmental justice.",
    summary_pt:
      "Financiamento direto e flexível para grupos comunitários de base, pescadores artesanais e ONGs locais na América Latina atuando na restauração de ecossistemas costeiros, conservação de manguezais, adaptação climática e justiça socioambiental.",
    source_url: "https://www.greengrants.org/",
    created_at: "2026-01-01T00:00:00Z",
  },
];

const PROPOSALS_CACHE_KEY = "grantbridge_proposals_cache";

const INITIAL_SEED_PROPOSALS: ProposalSummary[] = [
  {
    id: 4,
    organization_name: "Cooperativa Extrativista Ribeirinha do Pará",
    ong_profile:
      "Somos uma cooperativa extrativista de 140 famílias ribeirinhas no Pará (Amazônia) que produz óleo de copaíba, castanha-do-brasil e açaí manejado, buscando financiamento internacional para certificação orgânica, energia solar nas agroindústrias comunitárias e rastreabilidade contra o desmatamento.",
    grant_id: 5,
    match_score: 98,
    generated_proposal_en: `# Project Concept Note: Strengthening Sustainable Bioeconomy and Forest Protection in the Brazilian Amazon

## Executive Summary
This project seeks US$145,000 to empower a cooperative of 140 riverine families in Pará, Brazilian Amazon, engaged in the sustainable extraction and processing of copaíba oil, Brazil nuts, and açaí. The funding will enable organic certification for their products, implement solar energy solutions for community agro-industries, and establish a robust traceability system to combat deforestation. By enhancing market access, reducing carbon footprint, and ensuring forest-friendly supply chains, the initiative will bolster local livelihoods while safeguarding critical Amazonian biodiversity.

## Local Environmental Impact in Brazil
The cooperative operates within a highly biodiverse region of the Amazon, directly contributing to the conservation of standing forests through sustainable extractive practices. Organic certification will validate their commitment to ecological integrity, preventing the use of harmful chemicals and promoting healthy ecosystems. The transition to solar energy for agro-industries will significantly reduce reliance on fossil fuels, lowering greenhouse gas emissions and demonstrating a model for sustainable rural development. Furthermore, the traceability system will provide transparent proof of deforestation-free production, creating a strong market incentive for forest protection and empowering consumers to support environmentally responsible products. This directly addresses local deforestation pressures and biodiversity loss.

## Alignment with Donor Goals
This project aligns perfectly with the Rainforest Trust's "Action Fund for Threatened Tropical Forest & Bioeconomy Conservation" goals. Our cooperative's work directly supports the establishment of sustainable agroforestry and a standing-forest bioeconomy by valorizing non-timber forest products. The initiative to achieve organic certification and implement a traceability system directly contributes to halting deforestation and fostering sustainable economic alternatives that rely on intact forest ecosystems. By strengthening the economic viability of forest-dependent communities, we create powerful local stewards for conservation, a core tenet of the Rainforest Trust's mission to partner with local conservation NGOs and Indigenous associations in the Amazon.

## Budget Breakdown
* **Organic Certification Process (Consultancy, Audits, Fees):** US$ 30,000
* **Solar Energy System Installation (Panels, Batteries, Inverters for 3 agro-industries):** US$ 70,000
* **Traceability System Development & Implementation (Software, Training, Equipment):** US$ 35,000
* **Contingency (5%):** US$ 10,000

**Total Requested:** US$ 145,000

## UN SDGs
This project directly contributes to several UN Sustainable Development Goals:
* **SDG 1: No Poverty** (Target 1.2 & Target 1.4)
* **SDG 2: Zero Hunger** (Target 2.3)
* **SDG 7: Affordable and Clean Energy** (Target 7.2)
* **SDG 8: Decent Work and Economic Growth** (Target 8.5)
* **SDG 12: Responsible Consumption and Production** (Target 12.2)
* **SDG 13: Climate Action** (Target 13.1)
* **SDG 15: Life on Land** (Target 15.1, Target 15.2 & Target 15.5)
* **SDG 17: Partnerships for the Goals** (Target 17.17)`,
    generated_proposal_pt: `# Nota Conceitual do Projeto: Fortalecimento da Bioeconomia Sustentável e Proteção Florestal na Amazônia Brasileira

## Resumo Executivo
Este projeto solicita US$ 145.000 para fortalecer uma cooperativa de 140 famílias ribeirinhas no Pará (Amazônia brasileira) dedicadas ao manejo sustentável de óleo de copaíba, castanha-do-brasil e açaí. O recurso viabilizará a certificação orgânica dos produtos, sistemas de energia solar para 3 agroindústrias comunitárias e um sistema de rastreabilidade contra o desmatamento.

## Impacto Ambiental Local no Brasil
Conservação direta da floresta em pé, transição para matriz energética limpa nas agroindústrias comunitárias e garantia de cadeias produtivas livres de desmatamento na Amazônia Oriental.

## Alinhamento com os Objetivos do Fundo Doador
Alinhamento direto com o Action Fund da Rainforest Trust para conservação de florestas tropicais ameaçadas e bioeconomia liderada por comunidades locais.

## Visão Geral do Orçamento
* **Certificação Orgânica (Consultoria, Auditorias e Taxas):** US$ 30,000
* **Energia Solar (Painéis, Baterias e Inversores para 3 agroindústrias):** US$ 70,000
* **Sistema de Rastreabilidade (Software, Capacitação e Equipamentos):** US$ 35,000
* **Contingência Operacional (5%):** US$ 10,000
**Total Solicitado:** US$ 145,000`,
    proposal_status: "draft",
    analysis_json: "{}",
    phone_notified: "5571*****34",
    notification_status: "provider_http_400",
    created_at: "2026-11-30T18:43:38.646153+00:00",
    grant_title:
      "Action Fund for Threatened Tropical Forest & Bioeconomy Conservation",
    grant_organization: "Rainforest Trust",
  },
  {
    id: 1,
    organization_name:
      "Associação de Marisqueiras e Pescadores da Baía de Todos-os-Santos",
    ong_profile:
      "Associação comunitária de mulheres marisqueiras e pescadores artesanais na Baía de Todos-os-Santos (Bahia, Brasil) que atua na restauração de 45 hectares de manguezais degradados, monitoramento participativo da biodiversidade costeira e educação ambiental climática para 220 famílias.",
    grant_id: 6,
    match_score: 95,
    generated_proposal_en: `# Project Concept Note: Community-Led Mangrove Restoration and Coastal Livelihoods in Baía de Todos-os-Santos, Brazil

## Executive Summary
This project proposes a comprehensive community-led initiative by a grassroots association of female shellfish gatherers (marisqueiras) and artisanal fishers in Baía de Todos-os-Santos, Bahia, Brazil. We aim to restore 45 hectares of degraded mangrove ecosystems, implement participatory coastal biodiversity monitoring, and deliver climate environmental education to 220 local families.

## Local Environmental Impact in Brazil
The restoration of 45 hectares of degraded mangroves in Baía de Todos-os-Santos will restore vital nursery habitats for marine species, sequester blue carbon, and protect shorelines from erosion and extreme weather events.

## Alignment with Donor Goals
This project aligns with the Blue Action Fund's "Marine Protected Areas & Coastal Livelihoods Grant" by strengthening coastal ecosystem resilience and sustainable livelihoods for 220 traditional fishing families.

## Budget Breakdown
**Total Estimated Project Cost: €850,000**
* **Personnel Costs:** €250,000
* **Mangrove Restoration Activities (45 ha):** €300,000
* **Participatory Monitoring & Research:** €120,000
* **Environmental Education & Community Outreach:** €80,000
* **Project Management, Audits & Contingency:** €100,000

## UN SDGs
* **SDG 14: Life Below Water** (Targets 14.2 & 14.5)
* **SDG 13: Climate Action** (Targets 13.1 & 13.2)
* **SDG 15: Life on Land** (Target 15.1)
* **SDG 4: Quality Education** (Target 4.7)
* **SDG 8: Decent Work and Economic Growth** (Target 8.5)
* **SDG 17: Partnerships for the Goals** (Target 17.17)`,
    generated_proposal_pt: `# Nota Conceitual do Projeto: Restauração Comunitária de Manguezais e Meios de Vida Costeiros na Baía de Todos-os-Santos, Brasil

## Resumo Executivo
Iniciativa liderada por mulheres marisqueiras e pescadores artesanais na Baía de Todos-os-Santos (Bahia) para restaurar 45 hectares de manguezais degradados, implementar monitoramento participativo da biodiversidade marinha e fortalecer a resiliência climática de 220 famílias costeiras.

## Impacto Ambiental Local no Brasil
Recuperação de 45 hectares de berçários marinhos e carbono azul, proteção costeira contra erosão e fortalecimento da pesca artesanal sustentável.

## Visão Geral do Orçamento
**Custo Total Estimado (3 anos): €850,000**
* **Equipe Técnica e Coordenação Local:** €250,000
* **Atividades de Restauração de Manguezais (45 ha):** €300,000
* **Monitoramento Participativo e Equipamentos:** €120,000
* **Educação Ambiental e Engajamento Comunitário:** €80,000
* **Gestão, Auditoria e Contingência:** €100,000`,
    proposal_status: "draft",
    analysis_json: "{}",
    phone_notified: "5571*****34",
    notification_status: "demo_fallback_zero_balance",
    created_at: "2026-11-30T18:21:43.854134+00:00",
    grant_title: "Marine Protected Areas & Coastal Livelihoods Grant",
    grant_organization: "Blue Action Fund",
  },
];

const QUICK_PRESETS = [
  {
    id: "manguezais",
    label: "Restauração de Manguezais — BA",
    tag: "Costeiro & Clima",
    icon: "waves" as const,
    text: "Associação comunitária de marisqueiras e pescadores artesanais em Salvador (BA) buscando financiamento para restauração de 18 hectares de manguezais degradados, viveiro comunitário de mudas nativas e monitoramento ambiental participativo com geração de renda verde para 45 famílias.",
  },
  {
    id: "reciclagem",
    label: "Cooperativa de Reciclagem Urbana",
    tag: "Economia Circular",
    icon: "recycle" as const,
    text: "Cooperativa de catadores e catadoras de materiais recicláveis atuando na coleta seletiva solidária e economia circular em bairros periféricos urbanos do Brasil, precisando de equipamentos de triagem, prensa hidráulica e capacitação para aumentar a taxa de reciclagem e reduzir emissões de metano em aterros.",
  },
  {
    id: "agrofloresta",
    label: "Agrofloresta e Bioeconomia — Amazônia",
    tag: "Floresta em Pé",
    icon: "trees" as const,
    text: "Iniciativa comunitária de agrofloresta, sistemas agroflorestais sintrópicos e bioeconomia de floresta em pé na Amazônia brasileira, reunindo 60 pequenos produtores rurais e lideranças locais na recuperação de nascentes e cadeias sustentáveis de açaí, cacau nativo e castanha.",
  },
];

type GrantCategoryFilter =
  | "all"
  | "rolling"
  | "latam"
  | "coastal"
  | "forest"
  | "circular";

const GRANT_FILTERS: { id: GrantCategoryFilter; label: string }[] = [
  { id: "all", label: "Todos" },
  { id: "rolling", label: "Fluxo Contínuo" },
  { id: "latam", label: "Brasil / América Latina" },
  { id: "coastal", label: "Costeiro & Marinho" },
  { id: "forest", label: "Floresta & Bioeconomia" },
  { id: "circular", label: "Economia Circular" },
];

type ServiceState = "loading" | "online" | "warning" | "offline";

interface ServiceStatusItem {
  key: string;
  label: string;
  state: ServiceState;
}

function safeExternalHref(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.href;
    }
  } catch {
    // ignore malformed URLs
  }
  return "#";
}

function matchesCategory(grant: Grant, category: GrantCategoryFilter): boolean {
  if (category === "all") return true;
  const text =
    `${grant.title} ${grant.organization} ${grant.country} ${grant.deadline} ${grant.description}`.toLowerCase();

  switch (category) {
    case "rolling":
      return (
        text.includes("rolling") ||
        text.includes("year-round") ||
        text.includes("contínuo") ||
        text.includes("quarterly")
      );
    case "latam":
      return (
        text.includes("brazil") ||
        text.includes("brasil") ||
        text.includes("latin america") ||
        text.includes("amazon") ||
        text.includes("amazônia")
      );
    case "coastal":
      return (
        text.includes("coastal") ||
        text.includes("marine") ||
        text.includes("mangrove") ||
        text.includes("coral") ||
        text.includes("fish")
      );
    case "forest":
      return (
        text.includes("forest") ||
        text.includes("amazon") ||
        text.includes("agroforestry") ||
        text.includes("bioeconomy") ||
        text.includes("biodiversity")
      );
    case "circular":
      return (
        text.includes("circular") ||
        text.includes("waste") ||
        text.includes("recycl") ||
        text.includes("adaptation")
      );
  }
}

export function GrantBridgeDashboard() {
  // Real health status from GET /api/health
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [healthError, setHealthError] = useState<string | null>(null);

  // Real grants from GET /api/grants (initialized with seed grants for zero cold-start delay)
  const [grants, setGrants] = useState<Grant[]>(INITIAL_SEED_GRANTS);
  const [grantsLoading, setGrantsLoading] = useState(true);
  const [grantsError, setGrantsError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<GrantCategoryFilter>("all");
  const [grantsLang, setGrantsLang] = useState<"pt" | "en">("pt");
  const [selectedGrantModal, setSelectedGrantModal] = useState<Grant | null>(
    null,
  );
  const [grantModalLang, setGrantModalLang] = useState<"pt" | "en">("pt");
  const [grantToDelete, setGrantToDelete] = useState<Grant | null>(null);
  const [deletingGrantId, setDeletingGrantId] = useState<number | null>(null);

  // Cold-start detection (> 4 seconds)
  const [initialColdStart, setInitialColdStart] = useState(false);
  const [coldStartSeconds, setColdStartSeconds] = useState(0);

  // Match engine & structured diagnosis state
  const [diagnosisData, setDiagnosisData] =
    useState<StructuredDiagnosisData>(EMPTY_DIAGNOSIS_DATA);
  const [ongProfile, setOngProfile] = useState("");
  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [lgpdConsent, setLgpdConsent] = useState(false);
  const [matchLoading, setMatchLoading] = useState(false);
  const [matchSlowNotice, setMatchSlowNotice] = useState(false);
  const [matchError, setMatchError] = useState<string | null>(null);
  const [pipelineLogs, setPipelineLogs] = useState<string[]>([]);
  const [matchResult, setMatchResult] = useState<MatchResponse | null>(null);
  const [proposalLang, setProposalLang] = useState<"en" | "pt">("en");
  const [copiedProposal, setCopiedProposal] = useState(false);
  const [isEditingProposal, setIsEditingProposal] = useState(false);
  const [editedProposalEn, setEditedProposalEn] = useState("");
  const [editedProposalPt, setEditedProposalPt] = useState("");
  const [savingProposalEdit, setSavingProposalEdit] = useState(false);

  // Saved proposals history from GET /api/proposals (initialized with real DB examples + localStorage cache for 0ms load)
  const [proposals, setProposals] = useState<ProposalSummary[]>(
    INITIAL_SEED_PROPOSALS,
  );
  const [proposalsLoading, setProposalsLoading] = useState(false);
  const [selectedModalProposal, setSelectedModalProposal] =
    useState<ProposalSummary | null>(null);
  const [modalLang, setModalLang] = useState<"en" | "pt">("en");
  const [copiedModalProposal, setCopiedModalProposal] = useState(false);
  const [isEditingModalProposal, setIsEditingModalProposal] = useState(false);
  const [modalEditedEn, setModalEditedEn] = useState("");
  const [modalEditedPt, setModalEditedPt] = useState("");
  const [proposalToDelete, setProposalToDelete] =
    useState<ProposalSummary | null>(null);
  const [deletingProposalId, setDeletingProposalId] = useState<number | null>(
    null,
  );
  const [verifyingGrantId, setVerifyingGrantId] = useState<number | null>(null);

  // Accessibility & Screen-Reader / Text-to-Speech (TTS) state
  const [srAnnouncement, setSrAnnouncement] = useState("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [largeProposalFont, setLargeProposalFont] = useState(false);

  // Modals state
  const [ingestModalOpen, setIngestModalOpen] = useState(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState(false);

  const resultRef = useRef<HTMLDivElement | null>(null);

  const fetchAllInitialData = useCallback(async () => {
    setHealthLoading(true);
    setGrantsLoading(true);
    setProposalsLoading(true);
    setHealthError(null);
    setGrantsError(null);
    setInitialColdStart(false);
    setColdStartSeconds(0);

    const startedAt = Date.now();
    const slowTimer = window.setTimeout(() => {
      setInitialColdStart(true);
    }, 4000);
    const tickInterval = window.setInterval(() => {
      setColdStartSeconds(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);

    const [healthOutcome, grantsOutcome, proposalsOutcome] =
      await Promise.allSettled([getHealth(), getGrants(), getProposals(10)]);

    window.clearTimeout(slowTimer);
    window.clearInterval(tickInterval);
    setInitialColdStart(false);

    if (healthOutcome.status === "fulfilled") {
      setHealth(healthOutcome.value);
      setHealthError(null);
    } else {
      setHealth(null);
      const err = healthOutcome.reason;
      setHealthError(
        err instanceof ApiError
          ? err.detail || err.message
          : "Não foi possível verificar o status da plataforma.",
      );
    }
    setHealthLoading(false);

    if (grantsOutcome.status === "fulfilled") {
      setGrants(grantsOutcome.value.grants);
      setGrantsError(null);
    } else {
      const err = grantsOutcome.reason;
      setGrantsError(
        err instanceof ApiError
          ? err.detail || err.message
          : "Não foi possível carregar os editais no momento.",
      );
    }
    setGrantsLoading(false);

    if (proposalsOutcome.status === "fulfilled") {
      const freshProposals =
        proposalsOutcome.value.proposals.length > 0
          ? proposalsOutcome.value.proposals
          : INITIAL_SEED_PROPOSALS;
      setProposals(freshProposals);
      try {
        window.localStorage.setItem(
          PROPOSALS_CACHE_KEY,
          JSON.stringify(freshProposals),
        );
      } catch {
        // ignore quota errors
      }
    }
    setProposalsLoading(false);
  }, []);

  const refreshProposalsOnly = useCallback(async () => {
    try {
      const data = await getProposals(10);
      if (data.proposals.length > 0) {
        setProposals(data.proposals);
        try {
          window.localStorage.setItem(
            PROPOSALS_CACHE_KEY,
            JSON.stringify(data.proposals),
          );
        } catch {
          // ignore quota errors
        }
      }
    } catch {
      // keep existing proposals list on transient error
    }
  }, []);

  const refreshGrantsOnly = useCallback(async () => {
    setGrantsLoading(true);
    setGrantsError(null);
    try {
      const data = await getGrants();
      setGrants(data.grants);
    } catch (err) {
      setGrantsError(
        err instanceof ApiError
          ? err.detail || err.message
          : "Falha ao atualizar a lista de editais.",
      );
    } finally {
      setGrantsLoading(false);
    }
  }, []);

  useEffect(() => {
    try {
      const cachedRaw = window.localStorage.getItem(PROPOSALS_CACHE_KEY);
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setProposals(parsed as ProposalSummary[]);
        }
      }
    } catch {
      // ignore invalid cache
    }
    void fetchAllInitialData();
  }, [fetchAllInitialData]);

  // Close Proposal Detail Modal, Grant Detail Modal, or Delete Confirmation Modals on Escape
  useEffect(() => {
    if (
      !selectedModalProposal &&
      !proposalToDelete &&
      !selectedGrantModal &&
      !grantToDelete
    )
      return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (proposalToDelete) {
          if (deletingProposalId === null) {
            setProposalToDelete(null);
          }
          return;
        }
        if (grantToDelete) {
          if (deletingGrantId === null) {
            setGrantToDelete(null);
          }
          return;
        }
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          window.speechSynthesis.cancel();
        }
        setIsSpeaking(false);
        if (selectedGrantModal) {
          setSelectedGrantModal(null);
          return;
        }
        setSelectedModalProposal(null);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    selectedModalProposal,
    proposalToDelete,
    deletingProposalId,
    selectedGrantModal,
    grantToDelete,
    deletingGrantId,
  ]);

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // User-facing service indicators backed strictly by real GET /api/health data
  const serviceStatuses: ServiceStatusItem[] = useMemo(() => {
    if (healthLoading) {
      return [
        { key: "radar", label: "Verificando Radar...", state: "loading" },
        { key: "analysis", label: "Verificando Análise...", state: "loading" },
        { key: "alerts", label: "Verificando Alertas...", state: "loading" },
      ];
    }

    if (!health) {
      return [
        { key: "radar", label: "Radar Climático Offline", state: "offline" },
        { key: "analysis", label: "Análise Indisponível", state: "offline" },
        { key: "alerts", label: "Alertas Indisponíveis", state: "offline" },
      ];
    }

    const { neon_postgresql, firecrawl_v2, gemini_ai, nvoip_v3 } =
      health.integrations;

    const dbReady =
      neon_postgresql.connected && neon_postgresql.status === "ok";
    const scrapingReady =
      firecrawl_v2.configured && firecrawl_v2.status === "ready";
    const radarState: ServiceState =
      dbReady && scrapingReady
        ? "online"
        : dbReady || neon_postgresql.status === "not_configured"
          ? "warning"
          : "offline";

    const analysisState: ServiceState =
      gemini_ai.configured && gemini_ai.status === "ready"
        ? "online"
        : "offline";

    const alertsState: ServiceState =
      nvoip_v3.configured && nvoip_v3.status === "ready"
        ? "online"
        : "offline";

    return [
      {
        key: "radar",
        label:
          radarState === "online"
            ? "Radar Climático Online"
            : radarState === "warning"
              ? "Radar em Modo Parcial"
              : "Radar Climático Offline",
        state: radarState,
      },
      {
        key: "analysis",
        label:
          analysisState === "online"
            ? "Análise Inteligente Ativa"
            : "Análise Indisponível",
        state: analysisState,
      },
      {
        key: "alerts",
        label:
          alertsState === "online"
            ? "Alertas Habilitados"
            : "Alertas Indisponíveis",
        state: alertsState,
      },
    ];
  }, [health, healthLoading]);

  const filteredGrants = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return grants.filter((grant) => {
      if (!matchesCategory(grant, activeFilter)) return false;
      if (!query) return true;
      const haystack =
        `${grant.title} ${grant.title_pt || ""} ${grant.organization} ${grant.country} ${grant.description} ${grant.summary_pt || ""} ${grant.funding_amount} ${grant.deadline}`.toLowerCase();
      return haystack.includes(query);
    });
  }, [grants, searchQuery, activeFilter]);

  function getGrantDisplayTitle(grant: Grant, lang: "pt" | "en"): string {
    if (lang === "pt" && grant.title_pt?.trim()) {
      return grant.title_pt.trim();
    }
    return grant.title;
  }

  function getGrantDisplaySummary(grant: Grant, lang: "pt" | "en"): string {
    if (lang === "pt" && grant.summary_pt?.trim()) {
      return grant.summary_pt.trim();
    }
    return grant.description;
  }

  function handleOpenGrantModal(grant: Grant) {
    setGrantModalLang(grantsLang);
    setSelectedGrantModal(grant);
    setSrAnnouncement(
      `Modal de detalhes aberto para o edital ${getGrantDisplayTitle(grant, grantsLang)} da organização ${grant.organization}.`,
    );
  }

  function requestDeleteGrant(grant: Grant) {
    setGrantToDelete(grant);
    setSrAnnouncement(
      `Confirmação necessária: deseja excluir o edital ${getGrantDisplayTitle(grant, grantsLang)}?`,
    );
  }

  async function confirmDeleteGrant() {
    if (!grantToDelete) return;
    const grantId = grantToDelete.id;

    setDeletingGrantId(grantId);
    try {
      await deleteGrant(grantId);
      setGrants((prev) => prev.filter((item) => item.id !== grantId));
      if (selectedGrantModal?.id === grantId) {
        setSelectedGrantModal(null);
      }
      setGrantToDelete(null);
      setSrAnnouncement("Edital excluído do radar com sucesso.");
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.detail || err.message
          : "Não foi possível excluir o edital.";
      setGrantsError(msg);
      setSrAnnouncement(`Erro ao excluir edital: ${msg}`);
    } finally {
      setDeletingGrantId(null);
    }
  }

  async function handleReverifyGrant(grant: Grant) {
    setVerifyingGrantId(grant.id);
    try {
      const todayIso = new Date().toISOString().slice(0, 10);
      const response = await updateGrant(grant.id, {
        last_verified_at: todayIso,
        verification_status:
          grant.id <= 6 ? "verified_official_source" : "firecrawl_extracted",
      });
      setGrants((prev) =>
        prev.map((item) => (item.id === grant.id ? response.grant : item)),
      );
      if (selectedGrantModal?.id === grant.id) {
        setSelectedGrantModal(response.grant);
      }
      setSrAnnouncement(
        `Verificação do edital ${getGrantDisplayTitle(grant, grantsLang)} atualizada para ${todayIso}.`,
      );
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.detail || err.message
          : "Não foi possível atualizar a data de verificação do edital.";
      setGrantsError(msg);
    } finally {
      setVerifyingGrantId(null);
    }
  }

  function getCallStatusBadge(callStatus?: string) {
    switch (callStatus) {
      case "open":
        return {
          label: "Inscrições Abertas",
          className:
            "bg-[#20BD80]/20 text-[#57DCA0] border border-[#20BD80]/45",
        };
      case "periodic_calls":
        return {
          label: "Chamadas Periódicas",
          className:
            "bg-[#E7BD71]/15 text-[#E7BD71] border border-[#E7BD71]/35",
        };
      case "upcoming":
        return {
          label: "Chamada Prevista",
          className: "bg-sky-500/15 text-sky-300 border border-sky-500/35",
        };
      case "closed":
        return {
          label: "Chamada Encerrada",
          className: "bg-red-500/15 text-red-300 border border-red-500/35",
        };
      default:
        return {
          label: "Fluxo Contínuo",
          className:
            "bg-[#20BD80]/15 text-[#57DCA0] border border-[#20BD80]/35",
        };
    }
  }

  function getVerificationBadge(verificationStatus?: string) {
    if (verificationStatus === "firecrawl_extracted") {
      return {
        label: "Extração Automática de Edital",
        className: "text-[#E7BD71] bg-[#050B08] border border-[#1A2F24]",
      };
    }
    if (verificationStatus === "unverified") {
      return {
        label: "Verificação Pendente",
        className: "text-red-300 bg-[#050B08] border border-red-500/30",
      };
    }
    return {
      label: "Fonte Oficial Verificada",
      className: "text-[#57DCA0] bg-[#050B08] border border-[#1A2F24]",
    };
  }

  function getProposalStatusBadge(status?: string) {
    if (status === "ready_to_submit") {
      return {
        label: "Pronta para Submissão",
        className: "bg-[#20BD80]/20 text-[#57DCA0] border border-[#20BD80]/45",
      };
    }
    if (status === "community_review") {
      return {
        label: "Em Revisão Comunitária",
        className: "bg-[#E7BD71]/15 text-[#E7BD71] border border-[#E7BD71]/35",
      };
    }
    return {
      label: "Rascunho Gerado",
      className: "bg-[#050B08] text-[#8EA396] border border-[#1A2F24]",
    };
  }

  async function handleSaveProposalEdit() {
    if (!matchResult) return;
    setSavingProposalEdit(true);
    try {
      const response = await updateProposal(matchResult.proposal_id, {
        generated_proposal_en: editedProposalEn,
        generated_proposal_pt: editedProposalPt,
      });
      setMatchResult({
        ...matchResult,
        generated_proposal_en: response.proposal.generated_proposal_en,
        generated_proposal_pt:
          response.proposal.generated_proposal_pt || editedProposalPt,
      });
      setProposals((prev) =>
        prev.map((p) => (p.id === response.proposal.id ? response.proposal : p)),
      );
      setIsEditingProposal(false);
      setSrAnnouncement("Alterações da proposta salvas no banco de dados.");
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.detail || err.message
          : "Não foi possível salvar as alterações da proposta.";
      setMatchError(msg);
    } finally {
      setSavingProposalEdit(false);
    }
  }

  async function handleChangeProposalStatus(
    proposalId: number,
    newStatus: "draft" | "community_review" | "ready_to_submit",
  ) {
    try {
      const response = await updateProposal(proposalId, {
        proposal_status: newStatus,
      });
      setProposals((prev) =>
        prev.map((p) => (p.id === proposalId ? response.proposal : p)),
      );
      if (matchResult?.proposal_id === proposalId) {
        setMatchResult({
          ...matchResult,
          proposal_status: newStatus,
        });
      }
      if (selectedModalProposal?.id === proposalId) {
        setSelectedModalProposal(response.proposal);
      }
      setSrAnnouncement("Status da proposta atualizado com sucesso.");
    } catch {
      // ignore transient status update error
    }
  }

  async function handleSaveModalProposalEdit() {
    if (!selectedModalProposal) return;
    setSavingProposalEdit(true);
    try {
      const response = await updateProposal(selectedModalProposal.id, {
        generated_proposal_en: modalEditedEn,
        generated_proposal_pt: modalEditedPt,
      });
      setSelectedModalProposal(response.proposal);
      setProposals((prev) =>
        prev.map((p) => (p.id === response.proposal.id ? response.proposal : p)),
      );
      if (matchResult?.proposal_id === response.proposal.id) {
        setMatchResult({
          ...matchResult,
          generated_proposal_en: response.proposal.generated_proposal_en,
          generated_proposal_pt:
            response.proposal.generated_proposal_pt || modalEditedPt,
        });
      }
      setIsEditingModalProposal(false);
      setSrAnnouncement("Alterações da proposta salvas no histórico.");
    } catch {
      // ignore transient modal save error
    } finally {
      setSavingProposalEdit(false);
    }
  }

  async function handleRunMatch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMatchError(null);

    const activePhone = alertsEnabled ? whatsappPhone.trim() : "";
    if (activePhone && !lgpdConsent) {
      setMatchError(
        "Para receber alertas por SMS/WhatsApp, marque o consentimento explícito de tratamento do telefone conforme a LGPD.",
      );
      return;
    }

    const parsed = MatchRequestSchema.safeParse({
      organization_name: diagnosisData.organizationName.trim(),
      ong_profile: ongProfile,
      whatsapp_phone: activePhone,
      lgpd_consent: alertsEnabled && lgpdConsent,
    });

    if (!parsed.success) {
      setMatchError(
        parsed.error.issues[0]?.message ||
          "Revise os campos antes de buscar oportunidades.",
      );
      return;
    }

    setMatchLoading(true);
    setMatchSlowNotice(false);
    setPipelineLogs([
      "Auditando os 12 critérios do diagnóstico da organização...",
      "Comparando elegibilidade jurídica, bioma e orçamento com editais verificados...",
      "Calculando pontuação auditável (5 critérios) e redigindo Concept Note de 14 seções...",
      ...(parsed.data.whatsapp_phone
        ? [`Solicitando envio de alerta por SMS / WhatsApp para ${parsed.data.whatsapp_phone}...`]
        : []),
    ]);

    const slowTimer = window.setTimeout(() => {
      setMatchSlowNotice(true);
    }, 4000);

    try {
      const response = await matchOrganization(parsed.data);
      setMatchResult(response);
      setEditedProposalEn(response.generated_proposal_en);
      setEditedProposalPt(response.generated_proposal_pt || "");
      setIsEditingProposal(false);
      setProposalLang("en");
      setSrAnnouncement(
        `Compatibilidade de ${response.match_score} por cento encontrada com o edital ${response.matched_grant.title} da organização ${response.matched_grant.organization}. A proposta técnica de 14 seções está disponível.`,
      );
      void refreshProposalsOnly();
      setPipelineLogs((prev) => [
        ...prev,
        `Compatibilidade auditada (${response.match_score}/100)! Concept Note de 14 seções gerada com sucesso.`,
      ]);
      window.setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 120);
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.detail || err.message
          : "Erro inesperado ao calcular a compatibilidade.";
      setMatchError(msg);
      setPipelineLogs((prev) => [...prev, `Não foi possível concluir: ${msg}`]);
    } finally {
      window.clearTimeout(slowTimer);
      setMatchLoading(false);
      setMatchSlowNotice(false);
    }
  }

  function handleLoadSavedProposal(proposal: ProposalSummary) {
    const matchedGrant =
      grants.find((g) => g.id === proposal.grant_id) ||
      grants.find((g) => g.title === proposal.grant_title) ||
      grants[0] ||
      INITIAL_SEED_GRANTS[0];

    let parsedAnalysis: Record<string, unknown> = {};
    try {
      parsedAnalysis = JSON.parse(proposal.analysis_json || "{}");
    } catch {
      parsedAnalysis = {};
    }

    const loadedResult: MatchResponse = {
      proposal_id: proposal.id,
      organization_name: proposal.organization_name || "",
      proposal_status: proposal.proposal_status || "draft",
      match_score: proposal.match_score,
      match_reasoning_pt:
        typeof parsedAnalysis.match_reasoning_pt === "string" &&
        parsedAnalysis.match_reasoning_pt.trim()
          ? parsedAnalysis.match_reasoning_pt
          : `Proposta recuperada do histórico para a organização ("${proposal.ong_profile.slice(0, 140)}${proposal.ong_profile.length > 140 ? "..." : ""}") com ${proposal.match_score}% de compatibilidade com ${proposal.grant_title || matchedGrant.title}.`,
      score_breakdown: Array.isArray(parsedAnalysis.score_breakdown)
        ? (parsedAnalysis.score_breakdown as MatchResponse["score_breakdown"])
        : [],
      met_requirements: Array.isArray(parsedAnalysis.met_requirements)
        ? (parsedAnalysis.met_requirements as string[])
        : [],
      unmet_requirements: Array.isArray(parsedAnalysis.unmet_requirements)
        ? (parsedAnalysis.unmet_requirements as string[])
        : [],
      missing_information: Array.isArray(parsedAnalysis.missing_information)
        ? (parsedAnalysis.missing_information as string[])
        : [],
      ineligibility_risks: Array.isArray(parsedAnalysis.ineligibility_risks)
        ? (parsedAnalysis.ineligibility_risks as string[])
        : [],
      alternative_grants: Array.isArray(parsedAnalysis.alternative_grants)
        ? (parsedAnalysis.alternative_grants as MatchResponse["alternative_grants"])
        : [],
      ai_mode: "history",
      matched_grant: {
        ...matchedGrant,
        title: proposal.grant_title || matchedGrant.title,
        organization: proposal.grant_organization || matchedGrant.organization,
      },
      generated_proposal_en: proposal.generated_proposal_en,
      generated_proposal_pt: proposal.generated_proposal_pt || "",
      notification: {
        status: proposal.notification_status,
        phone: proposal.phone_notified || "",
        detail: "Registro recuperado do histórico de propostas.",
      },
      created_at: proposal.created_at,
    };

    setMatchResult(loadedResult);
    setEditedProposalEn(proposal.generated_proposal_en);
    setEditedProposalPt(proposal.generated_proposal_pt || "");
    setIsEditingProposal(false);
    setProposalLang("en");
    setModalLang("en");
    setModalEditedEn(proposal.generated_proposal_en);
    setModalEditedPt(proposal.generated_proposal_pt || "");
    setIsEditingModalProposal(false);
    setSelectedModalProposal(proposal);
    setSrAnnouncement(
      `Modal de visualização aberto para a proposta do edital ${proposal.grant_title || matchedGrant.title}, com ${proposal.match_score}% de compatibilidade.`,
    );
  }

  function buildPortugueseReviewFromProposal(
    proposal: ProposalSummary,
    grantTitle: string,
    grantOrg: string,
  ): string {
    if (proposal.generated_proposal_pt?.trim()) {
      return proposal.generated_proposal_pt.trim();
    }
    if (
      matchResult &&
      matchResult.proposal_id === proposal.id &&
      matchResult.generated_proposal_pt?.trim()
    ) {
      return matchResult.generated_proposal_pt.trim();
    }
    return `# GUIA DE REVISÃO COMUNITÁRIA EM PORTUGUÊS
**Edital Selecionado:** ${grantTitle} (${grantOrg})
**Compatibilidade Calculada:** ${proposal.match_score}%
**Data de Geração:** ${formatProposalDate(proposal.created_at)}

## Perfil da Organização Brasileira Analisada
${proposal.ong_profile}

---

## Texto Integral da Proposta Técnica Original (Concept Note)
${proposal.generated_proposal_en}`;
  }

  function getModalActiveProposalText(proposal: ProposalSummary): string {
    if (isEditingModalProposal) {
      return modalLang === "pt" ? modalEditedPt : modalEditedEn;
    }
    const fallbackGrant = grants.find((g) => g.id === proposal.grant_id);
    const grantTitle =
      proposal.grant_title ||
      fallbackGrant?.title ||
      "Edital Climático Internacional";
    const grantOrg =
      proposal.grant_organization ||
      fallbackGrant?.organization ||
      "Fundo Internacional";

    if (modalLang === "pt") {
      return buildPortugueseReviewFromProposal(proposal, grantTitle, grantOrg);
    }
    return proposal.generated_proposal_en;
  }

  async function handleCopyModalProposal(proposal: ProposalSummary) {
    const activeText = getModalActiveProposalText(proposal);
    if (!activeText) return;
    try {
      await navigator.clipboard.writeText(activeText);
      setCopiedModalProposal(true);
      setSrAnnouncement("Texto da proposta copiado para a área de transferência.");
      window.setTimeout(() => setCopiedModalProposal(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  }

  function handleDownloadModalProposal(
    proposal: ProposalSummary,
    extension: "md" | "txt",
  ) {
    const activeText = getModalActiveProposalText(proposal);
    if (!activeText) return;
    const title = proposal.grant_title || "proposal";
    const slug = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const langSuffix = modalLang === "pt" ? "PT-BR" : "EN";
    const mime =
      extension === "md"
        ? "text/markdown;charset=utf-8"
        : "text/plain;charset=utf-8";
    const blob = new Blob([activeText], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `GrantBridge-Concept-Note-${langSuffix}-${slug || "proposal"}.${extension}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function requestDeleteProposal(proposal: ProposalSummary) {
    setProposalToDelete(proposal);
    setSrAnnouncement(
      `Confirmação necessária: deseja excluir a proposta do edital ${proposal.grant_title || "selecionado"}?`,
    );
  }

  async function confirmDeleteProposal() {
    if (!proposalToDelete) return;
    const proposalId = proposalToDelete.id;

    setDeletingProposalId(proposalId);
    try {
      await deleteProposal(proposalId);
      setProposals((prev) => prev.filter((item) => item.id !== proposalId));
      if (selectedModalProposal?.id === proposalId) {
        setSelectedModalProposal(null);
      }
      if (matchResult?.proposal_id === proposalId) {
        setMatchResult(null);
      }
      setProposalToDelete(null);
      setSrAnnouncement("Proposta excluída do histórico com sucesso.");
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.detail || err.message
          : "Não foi possível excluir a proposta.";
      setMatchError(msg);
      setSrAnnouncement(`Erro ao excluir proposta: ${msg}`);
    } finally {
      setDeletingProposalId(null);
    }
  }

  function handleToggleSpeech(textToSpeak: string, lang: "en" | "pt") {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setMatchError(
        "Seu navegador não suporta leitura em voz alta (Web Speech API).",
      );
      return;
    }

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      setSrAnnouncement("Leitura em voz alta interrompida.");
      return;
    }

    window.speechSynthesis.cancel();
    const cleanedText = textToSpeak.replace(/[#*_`>-]/g, " ");
    const utterance = new SpeechSynthesisUtterance(cleanedText);
    utterance.lang = lang === "pt" ? "pt-BR" : "en-US";
    utterance.rate = 1.0;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    setSrAnnouncement(
      lang === "pt"
        ? "Iniciando leitura em voz alta em português."
        : "Iniciando leitura em voz alta em inglês.",
    );
    window.speechSynthesis.speak(utterance);
  }

  function formatProposalDate(isoDate: string): string {
    try {
      const date = new Date(isoDate);
      if (Number.isNaN(date.getTime())) return isoDate;
      return date.toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoDate;
    }
  }

  function getActiveProposalText(): string {
    if (!matchResult) return "";
    if (isEditingProposal) {
      return proposalLang === "pt" ? editedProposalPt : editedProposalEn;
    }
    if (proposalLang === "pt") {
      return (
        matchResult.generated_proposal_pt?.trim() ||
        matchResult.generated_proposal_en
      );
    }
    return matchResult.generated_proposal_en;
  }

  async function handleCopyProposal() {
    const activeText = getActiveProposalText();
    if (!activeText) return;
    try {
      await navigator.clipboard.writeText(activeText);
      setCopiedProposal(true);
      window.setTimeout(() => setCopiedProposal(false), 2000);
    } catch {
      setMatchError(
        "Não foi possível copiar automaticamente. Selecione o texto manualmente.",
      );
    }
  }

  function handleDownloadProposal(extension: "md" | "txt") {
    const activeText = getActiveProposalText();
    if (!activeText || !matchResult) return;
    const slug = matchResult.matched_grant.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const langSuffix = proposalLang === "pt" ? "PT-BR" : "EN";
    const mime =
      extension === "md"
        ? "text/markdown;charset=utf-8"
        : "text/plain;charset=utf-8";
    const blob = new Blob([activeText], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `GrantBridge-Concept-Note-${langSuffix}-${slug || "proposal"}.${extension}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function renderPresetIcon(icon: "waves" | "recycle" | "trees") {
    if (icon === "waves")
      return <Waves className="w-4 h-4 text-[#57DCA0] shrink-0" />;
    if (icon === "recycle")
      return <Recycle className="w-4 h-4 text-[#57DCA0] shrink-0" />;
    return <Trees className="w-4 h-4 text-[#57DCA0] shrink-0" />;
  }

  function renderStatusDot(state: ServiceState) {
    if (state === "loading") {
      return (
        <span className="w-2 h-2 rounded-full bg-[#E7BD71] animate-pulse shrink-0" />
      );
    }
    if (state === "online") {
      return (
        <span className="w-2 h-2 rounded-full bg-[#20BD80] shadow-[0_0_8px_#20BD80] shrink-0" />
      );
    }
    if (state === "warning") {
      return <span className="w-2 h-2 rounded-full bg-[#E7BD71] shrink-0" />;
    }
    return <span className="w-2 h-2 rounded-full bg-red-400 shrink-0" />;
  }

  function getAlertDisplay(status: string, detail?: string) {
    if (status === "sent") {
      return {
        badge: "ENVIADO",
        className:
          "bg-[#20BD80]/20 text-[#57DCA0] border border-[#20BD80]/40",
        message: detail || "Alerta enviado com sucesso por SMS / WhatsApp.",
      };
    }
    if (status === "skipped") {
      return {
        badge: "DESATIVADO",
        className: "bg-[#050B08] text-[#8EA396] border border-[#1A2F24]",
        message:
          detail || "Notificação por SMS/WhatsApp não solicitada neste diagnóstico.",
      };
    }
    if (status === "not_configured") {
      return {
        badge: "NÃO CONFIGURADO",
        className: "bg-[#050B08] text-[#8EA396] border border-[#1A2F24]",
        message:
          detail ||
          "Serviço de notificações não configurado neste ambiente; nenhuma mensagem foi enviada.",
      };
    }
    return {
      badge: "NÃO ENVIADO (PROVEDOR)",
      className:
        "bg-[#E7BD71]/15 text-[#E7BD71] border border-[#E7BD71]/35",
      message:
        detail ||
        "O serviço de telefonia não concluiu o disparo de SMS (requer saldo ou permissão ativa na conta de envio).",
    };
  }

  const isRefreshing = healthLoading || grantsLoading;

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col bg-[#050B08] text-[#F3F7F4]">
      {/* Skip-to-content link & ARIA live announcements for screen readers (NVDA / TalkBack / VoiceOver) */}
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-xl focus:bg-[#20BD80] focus:text-[#050B08] focus:font-display focus:font-bold focus:text-xs focus:shadow-lg"
      >
        Pular para o conteúdo principal
      </a>
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {srAnnouncement}
      </div>

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 border-b border-[#1A2F24] bg-[#050B08]/92 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand Logo */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <BrandMark className="w-9 h-9 sm:w-10 sm:h-10" />
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-base sm:text-lg tracking-tight text-[#F3F7F4] whitespace-nowrap">
                  GrantBridge{" "}
                  <span className="text-[#57DCA0]">AI</span>
                </span>
                <span className="hidden md:inline-flex items-center font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0B1611] border border-[#1A2F24] text-[#57DCA0] whitespace-nowrap">
                  Hack Brasil 2026
                </span>
              </div>
              <p className="text-[11px] text-[#8EA396] hidden sm:block truncate">
                Meio Ambiente &amp; Economia Verde
              </p>
            </div>
          </div>

          {/* Quick Navigation Anchor Bar (Desktop) */}
          <nav
            aria-label="Navegação rápida da plataforma"
            className="hidden lg:flex items-center gap-1 px-2 py-1 rounded-xl bg-[#0B1611] border border-[#1A2F24] text-xs"
          >
            <a
              href="#diagnostico-organizacao"
              className="px-2.5 py-1 rounded-lg text-[#8EA396] hover:text-[#57DCA0] hover:bg-[#050B08] transition"
            >
              1. Diagnóstico
            </a>
            <a
              href="#dossie-resultado"
              className="px-2.5 py-1 rounded-lg text-[#8EA396] hover:text-[#57DCA0] hover:bg-[#050B08] transition"
            >
              2. Dossiê &amp; Proposta
            </a>
            <a
              href="#radar-editais"
              className="px-2.5 py-1 rounded-lg text-[#8EA396] hover:text-[#57DCA0] hover:bg-[#050B08] transition"
            >
              3. Radar ({grants.length})
            </a>
            <a
              href="#historico-propostas"
              className="px-2.5 py-1 rounded-lg text-[#8EA396] hover:text-[#57DCA0] hover:bg-[#050B08] transition"
            >
              4. Histórico ({proposals.length})
            </a>
            <button
              type="button"
              onClick={() => setPrivacyModalOpen(true)}
              className="px-2.5 py-1 rounded-lg text-[#57DCA0] hover:bg-[#050B08] transition cursor-pointer inline-flex items-center gap-1"
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>LGPD</span>
            </button>
          </nav>

          {/* Actions + Desktop Status Pills */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden xl:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0B1611] border border-[#1A2F24]">
              {serviceStatuses.map((item) => (
                <div
                  key={item.key}
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-[#050B08]/80 border border-[#1A2F24]/80 text-[11px] font-medium whitespace-nowrap"
                >
                  {renderStatusDot(item.state)}
                  <span
                    className={
                      item.state === "online"
                        ? "text-[#F3F7F4]"
                        : item.state === "warning" || item.state === "loading"
                          ? "text-[#E7BD71]"
                          : "text-red-300"
                    }
                  >
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Compact Icon-Only Reload Button */}
            <button
              type="button"
              onClick={() => void fetchAllInitialData()}
              disabled={isRefreshing}
              title="Atualizar dados do radar"
              aria-label="Atualizar dados do radar"
              className="w-10 h-10 inline-flex items-center justify-center rounded-xl bg-[#0B1611] border border-[#1A2F24] hover:border-[#20BD80]/55 text-[#8EA396] hover:text-[#57DCA0] transition cursor-pointer disabled:opacity-50 shrink-0"
            >
              <RefreshCw
                className={`w-4 h-4 transition-transform ${isRefreshing ? "animate-spin text-[#57DCA0]" : ""}`}
              />
            </button>

            <button
              type="button"
              onClick={() => setIngestModalOpen(true)}
              className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-display font-bold bg-[#20BD80] hover:bg-[#29D18F] text-[#050B08] px-3 sm:px-4 py-2 rounded-xl transition cursor-pointer shadow-[0_8px_24px_-10px_rgba(32,189,128,0.65)] whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              <span>Adicionar Edital</span>
            </button>
          </div>
        </div>

        {/* Compact Status Pills on Mobile / Tablet */}
        <div className="xl:hidden border-t border-[#1A2F24]/70 px-4 sm:px-6 py-2">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center gap-1.5">
            {serviceStatuses.map((item) => (
              <div
                key={item.key}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B1611] border border-[#1A2F24] text-[11px] font-medium whitespace-nowrap"
              >
                {renderStatusDot(item.state)}
                <span
                  className={
                    item.state === "online"
                      ? "text-[#F3F7F4]"
                      : item.state === "warning" || item.state === "loading"
                        ? "text-[#E7BD71]"
                        : "text-red-300"
                  }
                >
                  {item.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Friendly Cold-Start Banner (> 4s on initial load) */}
      {initialColdStart && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="rounded-2xl bg-[#0B1611] border border-[#E7BD71]/40 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-start sm:items-center gap-2.5 text-[#E7BD71] min-w-0 flex-1">
              <Clock className="w-4 h-4 shrink-0 animate-pulse mt-0.5 sm:mt-0" />
              <span className="break-words">
                <strong className="text-[#F3F7F4]">
                  Iniciando o servidor da plataforma...
                </strong>{" "}
                A primeira consulta pode levar de 30 a 50 segundos enquanto
                carregamos o radar de oportunidades climáticas.
              </span>
            </div>
            <span className="font-mono text-[#E7BD71] shrink-0">
              {coldStartSeconds}s
            </span>
          </div>
        </div>
      )}

      {/* Service Unreachable Banner */}
      {!healthLoading && healthError && (
        <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-4">
          <div className="rounded-2xl bg-red-950/35 border border-red-500/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-red-200">
            <div className="flex items-start sm:items-center gap-2.5 min-w-0 flex-1">
              <WifiOff className="w-4 h-4 text-red-400 shrink-0 mt-0.5 sm:mt-0" />
              <span className="break-words">
                <strong>Plataforma temporariamente indisponível:</strong>{" "}
                {healthError}
              </span>
            </div>
            <button
              type="button"
              onClick={() => void fetchAllInitialData()}
              className="font-mono text-[11px] underline text-red-100 hover:text-white cursor-pointer shrink-0"
            >
              Tentar novamente
            </button>
          </div>
        </div>
      )}

      {/* Hero Section with Responsive Vector Globe SVG */}
      <section className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-8 pb-6">
        <div className="gb-card rounded-3xl p-4 sm:p-6 lg:p-10 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-7 space-y-4 sm:space-y-5 min-w-0">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#050B08] border border-[#1A2F24] text-[11px] font-mono text-[#57DCA0] max-w-full">
                <span className="w-1.5 h-1.5 rounded-full bg-[#20BD80] shrink-0" />
                <span className="truncate">
                  Ponte Inteligente • Financiamento Climático Global
                </span>
              </div>

              <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight leading-[1.12] text-[#F3F7F4] break-words">
                Conecte iniciativas ambientais brasileiras a{" "}
                <span className="text-[#57DCA0]">
                  fundos climáticos internacionais.
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#8EA396] max-w-2xl leading-relaxed">
                Base curada de programas internacionais verificados em suas
                fontes oficiais, diagnóstico estruturado de elegibilidade com
                pontuação auditável em 5 critérios e geração de{" "}
                <em>Project Concept Note</em> completa de 14 seções (Inglês e
                Português).
              </p>

              {/* 3 KPIs — Stacked 1-col on mobile, 3-col on sm+ */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="rounded-2xl bg-[#050B08]/90 border border-[#1A2F24] p-3.5 sm:p-4 flex sm:block items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-[#57DCA0] sm:justify-between sm:mb-1.5">
                      <Globe2 className="w-4 h-4 shrink-0" />
                      <span className="font-mono text-[10px] uppercase text-[#8EA396]">
                        Radar
                      </span>
                    </div>
                    <p className="text-xs text-[#8EA396] mt-0.5 sm:hidden">
                      Editais Ativos
                    </p>
                  </div>
                  <div className="text-right sm:text-left">
                    <div className="font-display text-2xl sm:text-3xl font-bold text-[#F3F7F4]">
                      {grants.length}
                    </div>
                    <p className="text-[11px] text-[#8EA396] mt-0.5 hidden sm:block">
                      Editais Ativos
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#050B08]/90 border border-[#1A2F24] p-3.5 sm:p-4 flex sm:block items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-[#E7BD71] sm:justify-between sm:mb-1.5">
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span className="font-mono text-[10px] uppercase text-[#8EA396]">
                        Idioma
                      </span>
                    </div>
                    <p className="text-xs text-[#8EA396] mt-0.5 sm:hidden">
                      Proposta Pronta
                    </p>
                  </div>
                  <div className="text-right sm:text-left">
                    <div className="font-display text-2xl sm:text-3xl font-bold text-[#E7BD71]">
                      PT→EN
                    </div>
                    <p className="text-[11px] text-[#8EA396] mt-0.5 hidden sm:block">
                      Proposta Pronta
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl bg-[#050B08]/90 border border-[#1A2F24] p-3.5 sm:p-4 flex sm:block items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-[#57DCA0] sm:justify-between sm:mb-1.5">
                      <MessageSquare className="w-4 h-4 shrink-0" />
                      <span className="font-mono text-[10px] uppercase text-[#8EA396]">
                        Celular
                      </span>
                    </div>
                    <p className="text-xs text-[#8EA396] mt-0.5 sm:hidden">
                      Alerta Direto
                    </p>
                  </div>
                  <div className="text-right sm:text-left">
                    <div className="font-display text-2xl sm:text-3xl font-bold text-[#57DCA0]">
                      SMS
                    </div>
                    <p className="text-[11px] text-[#8EA396] mt-0.5 hidden sm:block">
                      Alerta Direto
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Vector Globe SVG — Compact on Mobile */}
            <div className="lg:col-span-5 flex items-center justify-center py-1 sm:py-2">
              <BrazilGlobeSvg activeGrantsCount={grants.length} />
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main
        id="conteudo-principal"
        className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-10"
      >
        {/* Workspace: Form (5 cols) + Match Result / Guide (7 cols) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-start">
          {/* Left Column: NGO Diagnosis & Match Form */}
          <section
            id="diagnostico-organizacao"
            className="lg:col-span-5 min-w-0 scroll-mt-24"
          >
            <div className="gb-card rounded-3xl p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <h2 className="font-display text-lg sm:text-xl font-bold text-[#F3F7F4] flex items-center gap-2">
                  <Compass className="w-5 h-5 text-[#57DCA0] shrink-0" />
                  <span>Diagnóstico da Organização</span>
                </h2>
                <span className="font-mono text-[11px] text-[#57DCA0] bg-[#050B08] border border-[#1A2F24] px-2.5 py-0.5 rounded-full">
                  Passo 1
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#8EA396] mb-5 leading-relaxed">
                Descreva em português a atuação da sua ONG, cooperativa ou
                projeto comunitário no Brasil para encontrar o edital mais
                compatível.
              </p>

              {/* 3 Quick-Fill Presets — Populate Structured Diagnosis & Synthesis */}
              <div className="mb-4">
                <span className="block font-mono text-[11px] uppercase tracking-wider text-[#8EA396] mb-2">
                  Perfis de Exemplo Verificados (Preenchimento em 1 clique)
                </span>
                <div className="flex flex-col gap-2">
                  {QUICK_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => {
                        const presetStruct =
                          PRESET_DIAGNOSIS_DATA[preset.id] ||
                          EMPTY_DIAGNOSIS_DATA;
                        setDiagnosisData(presetStruct);
                        setOngProfile(
                          compileDiagnosisToProfile(presetStruct) || preset.text,
                        );
                        setMatchError(null);
                      }}
                      className="group min-h-[44px] w-full text-left bg-[#050B08] hover:bg-[#20BD80]/10 border border-[#1A2F24] hover:border-[#20BD80]/60 rounded-xl px-3.5 py-2.5 transition flex flex-wrap items-center justify-between gap-x-2 gap-y-1 cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        {renderPresetIcon(preset.icon)}
                        <span className="text-xs font-medium text-[#F3F7F4] break-words">
                          {preset.label}
                        </span>
                      </span>
                      <span className="font-mono text-[10px] text-[#8EA396] group-hover:text-[#57DCA0] shrink-0">
                        {preset.tag} →
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 12-Field Structured Diagnosis Builder */}
              <StructuredDiagnosisBuilder
                data={diagnosisData}
                onChange={(updated) => {
                  setDiagnosisData(updated);
                  const compiled = compileDiagnosisToProfile(updated);
                  if (compiled.trim().length > 0) {
                    setOngProfile(compiled);
                  }
                }}
                disabled={matchLoading}
                freeTextLength={ongProfile.length}
              />

              <form onSubmit={handleRunMatch} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <label
                      htmlFor="ong-profile-textarea"
                      className="text-xs font-medium text-[#F3F7F4]"
                    >
                      Síntese Consolidada do Diagnóstico (Editável)
                    </label>
                    <span className="font-mono text-[11px] text-[#8EA396] shrink-0">
                      {ongProfile.length}/4000
                    </span>
                  </div>
                  <textarea
                    id="ong-profile-textarea"
                    rows={5}
                    maxLength={4000}
                    value={ongProfile}
                    onChange={(e) => setOngProfile(e.target.value)}
                    disabled={matchLoading}
                    placeholder="Preencha os campos estruturados acima ou descreva livremente a organização, localização, bioma, problema ambiental, público beneficiado, orçamento estimado e experiência prévia..."
                    className="w-full rounded-2xl bg-[#050B08] border border-[#1A2F24] p-3.5 text-sm text-[#F3F7F4] placeholder:text-[#8EA396]/60 focus:outline-none focus:border-[#20BD80] focus:ring-2 focus:ring-[#20BD80]/20 transition resize-y"
                  />
                </div>

                {/* WhatsApp / SMS Alert Field with Explicit Toggle & LGPD Consent */}
                <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-3.5 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Smartphone className="w-4 h-4 text-[#E7BD71] shrink-0" />
                      <div>
                        <span className="text-xs font-medium text-[#F3F7F4] block">
                          Notificação por SMS / WhatsApp
                        </span>
                        <span className="text-[11px] text-[#8EA396]">
                          Opcional • Protegido com mascaramento LGPD
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={alertsEnabled}
                      onClick={() => setAlertsEnabled((prev) => !prev)}
                      className={`px-3 py-1 rounded-full text-[11px] font-mono transition cursor-pointer border ${
                        alertsEnabled
                          ? "bg-[#20BD80] text-[#050B08] border-[#20BD80] font-bold"
                          : "bg-[#0B1611] text-[#8EA396] border-[#1A2F24]"
                      }`}
                    >
                      {alertsEnabled ? "Ativado" : "Desativado"}
                    </button>
                  </div>

                  {alertsEnabled && (
                    <div className="space-y-2.5 pt-2 border-t border-[#1A2F24]">
                      <div>
                        <label
                          htmlFor="whatsapp-phone-input"
                          className="block text-[11px] text-[#8EA396] mb-1"
                        >
                          Telefone Brasileiro com DDD (ex: 71999999999 ou +55
                          71...)
                        </label>
                        <input
                          id="whatsapp-phone-input"
                          type="tel"
                          inputMode="numeric"
                          maxLength={30}
                          value={whatsappPhone}
                          onChange={(e) => setWhatsappPhone(e.target.value)}
                          disabled={matchLoading}
                          placeholder="Ex: 71999999999"
                          className="w-full min-h-[42px] rounded-xl bg-[#0B1611] border border-[#1A2F24] px-3.5 py-2 text-sm font-mono text-[#F3F7F4] placeholder:text-[#8EA396]/60 focus:outline-none focus:border-[#E7BD71]/70 transition"
                        />
                      </div>

                      <label className="flex items-start gap-2.5 text-[11px] text-[#8EA396] cursor-pointer select-none leading-snug">
                        <input
                          type="checkbox"
                          checked={lgpdConsent}
                          onChange={(e) => setLgpdConsent(e.target.checked)}
                          disabled={matchLoading}
                          className="mt-0.5 rounded border-[#1A2F24] bg-[#0B1611] text-[#20BD80] focus:ring-[#20BD80]"
                        />
                        <span>
                          Autorizo o uso deste número exclusivamente para envio
                          do alerta desta análise por SMS / WhatsApp, ciente do
                          mascaramento público e do direito de exclusão imediata
                          conforme a{" "}
                          <button
                            type="button"
                            onClick={() => setPrivacyModalOpen(true)}
                            className="text-[#57DCA0] underline hover:text-[#20BD80] cursor-pointer"
                          >
                            Política de Privacidade (LGPD)
                          </button>
                          .
                        </span>
                      </label>
                    </div>
                  )}
                </div>

                {matchError && (
                  <div className="rounded-xl bg-red-950/45 border border-red-500/35 p-3 text-xs text-red-200 flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    <span className="break-words">{matchError}</span>
                  </div>
                )}

                {matchSlowNotice && matchLoading && (
                  <div className="rounded-xl bg-[#050B08] border border-[#E7BD71]/40 p-3 text-xs text-[#E7BD71] flex items-start gap-2">
                    <Clock className="w-4 h-4 shrink-0 mt-0.5 animate-pulse" />
                    <span className="break-words">
                      Estamos finalizando a análise e redigindo sua proposta
                      técnica em inglês. A primeira solicitação pode levar de 30
                      a 50 segundos enquanto o servidor inicia.
                    </span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={matchLoading}
                  className="w-full min-h-[48px] py-3.5 px-4 sm:px-5 rounded-2xl bg-[#20BD80] hover:bg-[#29D18F] active:scale-[0.99] text-[#050B08] font-display font-bold text-sm transition shadow-[0_12px_28px_-12px_rgba(32,189,128,0.6)] flex items-center justify-center gap-2 text-center cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {matchLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      <span>Analisando Editais e Gerando Proposta...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>Encontrar Edital Compatível e Gerar Proposta</span>
                    </>
                  )}
                </button>
              </form>

              {/* User-Friendly Progress Log */}
              {pipelineLogs.length > 0 && (
                <div className="mt-4 rounded-2xl bg-[#050B08] border border-[#1A2F24] p-3.5 font-mono text-[11px] text-[#57DCA0] space-y-1.5 overflow-x-hidden">
                  {pipelineLogs.map((line, index) => (
                    <div
                      key={`${index}-${line}`}
                      className="leading-relaxed break-words"
                    >
                      <span className="text-[#8EA396] mr-1.5">&gt;</span>
                      {line}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Right Column: Match Result Dossier OR Guided Empty State */}
          <section
            id="dossie-resultado"
            className="lg:col-span-7 min-w-0 scroll-mt-24"
          >
            {matchResult ? (
              (() => {
                const alertDisplay = getAlertDisplay(
                  matchResult.notification.status,
                  matchResult.notification.detail,
                );
                const statusBadge = getProposalStatusBadge(
                  matchResult.proposal_status,
                );
                return (
                  <div
                    ref={resultRef}
                    className="gb-card rounded-3xl p-4 sm:p-6 border border-[#20BD80]/45 min-w-0"
                  >
                    {/* Header: Mobile stacks Match Score Ring ABOVE Title; sm+ places Title left & Ring right */}
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-5 border-b border-[#1A2F24]">
                      {/* Match Score Ring + Gold Funding Amount */}
                      <div className="sm:order-2 flex items-center gap-3.5 bg-[#050B08] border border-[#1A2F24] rounded-2xl px-4 py-3 w-full sm:w-auto shrink-0">
                        <MatchScoreRing score={matchResult.match_score} />
                        <div className="min-w-0">
                          <div className="font-mono text-[10px] uppercase tracking-wider text-[#8EA396]">
                            Financiamento
                          </div>
                          <div className="font-display font-bold text-sm text-[#E7BD71] mt-0.5 break-words">
                            {matchResult.matched_grant.funding_amount}
                          </div>
                          <a
                            href={safeExternalHref(
                              matchResult.matched_grant.source_url,
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-[#57DCA0] hover:underline mt-1"
                          >
                            <span>Portal Oficial Verificado</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        </div>
                      </div>

                      {/* Grant Title & Metadata */}
                      <div className="sm:order-1 space-y-1.5 flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase tracking-wider bg-[#20BD80]/20 text-[#57DCA0] border border-[#20BD80]/40 px-2.5 py-0.5 rounded-full">
                            <Award className="w-3.5 h-3.5 shrink-0" />
                            <span>Oportunidade Recomendada</span>
                          </span>
                          <span
                            className={`font-mono text-[10px] px-2.5 py-0.5 rounded-full ${statusBadge.className}`}
                          >
                            {statusBadge.label}
                          </span>
                        </div>
                        <h2 className="font-display text-lg sm:text-2xl font-bold text-[#F3F7F4] leading-snug break-words">
                          {getGrantDisplayTitle(
                            matchResult.matched_grant,
                            grantsLang,
                          )}
                        </h2>
                        <p className="text-xs text-[#57DCA0] font-medium break-words">
                          {matchResult.matched_grant.organization} •{" "}
                          {matchResult.matched_grant.country} • Janela:{" "}
                          {matchResult.matched_grant.deadline}
                        </p>
                      </div>
                    </div>

                    {/* Reasoning (PT-BR) + Transparent Provider Alert Status */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 my-4">
                      <div className="sm:col-span-7 rounded-2xl bg-[#050B08] border border-[#1A2F24] p-4 min-w-0">
                        <div className="font-mono text-[10px] uppercase tracking-wider text-[#57DCA0] mb-1.5">
                          Parecer Técnico de Compatibilidade
                        </div>
                        <p className="text-xs sm:text-sm text-[#F3F7F4]/90 leading-relaxed break-words">
                          {matchResult.match_reasoning_pt}
                        </p>
                      </div>

                      <div className="sm:col-span-5 rounded-2xl bg-[#050B08] border border-[#1A2F24] p-4 flex flex-col justify-between gap-2 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-[#E7BD71]">
                            Status da Notificação por SMS / WhatsApp
                          </span>
                          <span
                            className={`font-mono text-[10px] px-2 py-0.5 rounded-full ${alertDisplay.className}`}
                          >
                            {alertDisplay.badge}
                          </span>
                        </div>
                        <p className="text-xs text-[#8EA396] leading-snug break-words">
                          {alertDisplay.message}
                        </p>
                        {matchResult.notification.phone && (
                          <span className="font-mono text-[11px] text-[#F3F7F4] break-all">
                            Destino: +{matchResult.notification.phone}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Explainable 5-Criterion Breakdown, Met/Unmet Requirements, Missing Info, Risks & Alternatives */}
                    <ExplainableMatchPanel
                      totalScore={matchResult.match_score}
                      scoreBreakdown={matchResult.score_breakdown || []}
                      metRequirements={matchResult.met_requirements || []}
                      unmetRequirements={matchResult.unmet_requirements || []}
                      missingInformation={matchResult.missing_information || []}
                      ineligibilityRisks={matchResult.ineligibility_risks || []}
                      alternativeGrants={matchResult.alternative_grants || []}
                      onSelectAlternativeGrant={(grantId) => {
                        const found = grants.find((g) => g.id === grantId);
                        if (found) handleOpenGrantModal(found);
                      }}
                    />

                    {/* Concept Note Viewer & Editor (14 Sections EN / PT) + Workflow Status + Copy / .MD / .TXT */}
                    <div className="mt-5 min-w-0 pt-4 border-t border-[#1A2F24]">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 mb-3">
                        <div className="flex flex-wrap items-center gap-2 min-w-0">
                          <FileText className="w-4 h-4 text-[#57DCA0] shrink-0" />
                          <h3 className="font-display font-semibold text-sm text-[#F3F7F4] break-words">
                            Project Concept Note (14 Seções Internacionais)
                          </h3>
                          <select
                            aria-label="Status da proposta"
                            value={matchResult.proposal_status || "draft"}
                            onChange={(e) =>
                              void handleChangeProposalStatus(
                                matchResult.proposal_id,
                                e.target.value as
                                  | "draft"
                                  | "community_review"
                                  | "ready_to_submit",
                              )
                            }
                            className="rounded-lg bg-[#050B08] border border-[#1A2F24] px-2.5 py-1 text-[11px] font-mono text-[#57DCA0] focus:outline-none focus:border-[#20BD80]"
                          >
                            <option value="draft">Status: Rascunho</option>
                            <option value="community_review">
                              Status: Em Revisão Comunitária
                            </option>
                            <option value="ready_to_submit">
                              Status: Pronta para Submissão
                            </option>
                          </select>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {isEditingProposal ? (
                            <button
                              type="button"
                              onClick={() => void handleSaveProposalEdit()}
                              disabled={savingProposalEdit}
                              className="min-h-[38px] inline-flex items-center justify-center gap-1.5 text-xs font-display font-bold bg-[#E7BD71] hover:bg-[#f0ca82] text-[#050B08] px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap"
                            >
                              {savingProposalEdit ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                              ) : (
                                <Save className="w-3.5 h-3.5 shrink-0" />
                              )}
                              <span>Salvar Edição</span>
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setEditedProposalEn(
                                  matchResult.generated_proposal_en,
                                );
                                setEditedProposalPt(
                                  matchResult.generated_proposal_pt ||
                                    matchResult.generated_proposal_en,
                                );
                                setIsEditingProposal(true);
                              }}
                              className="min-h-[38px] inline-flex items-center justify-center gap-1.5 text-xs font-display font-semibold bg-[#050B08] hover:bg-[#1A2F24]/70 text-[#E7BD71] border border-[#E7BD71]/40 px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap"
                            >
                              <Edit3 className="w-3.5 h-3.5 shrink-0" />
                              <span>Editar Documento</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() =>
                              handleToggleSpeech(
                                getActiveProposalText(),
                                proposalLang,
                              )
                            }
                            aria-pressed={isSpeaking}
                            title="Ouvir proposta em voz alta (Acessibilidade)"
                            className={`min-h-[38px] inline-flex items-center justify-center gap-1.5 text-xs font-display font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap border ${
                              isSpeaking
                                ? "bg-[#E7BD71] text-[#050B08] border-[#E7BD71]"
                                : "bg-[#050B08] hover:bg-[#1A2F24]/60 text-[#57DCA0] border-[#1A2F24] hover:border-[#20BD80]/50"
                            }`}
                          >
                            {isSpeaking ? (
                              <>
                                <VolumeX className="w-3.5 h-3.5 shrink-0" />
                                <span>Parar Áudio</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3.5 h-3.5 shrink-0" />
                                <span>Ouvir</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setLargeProposalFont((prev) => !prev)
                            }
                            aria-pressed={largeProposalFont}
                            title="Alternar fonte ampliada para baixa visão"
                            className={`min-h-[38px] inline-flex items-center justify-center text-xs font-mono px-2.5 py-1.5 rounded-lg transition cursor-pointer border ${
                              largeProposalFont
                                ? "bg-[#20BD80]/20 text-[#57DCA0] border-[#20BD80]/50 font-bold"
                                : "bg-[#050B08] hover:bg-[#1A2F24]/60 text-[#8EA396] border-[#1A2F24]"
                            }`}
                          >
                            <span>A+</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => void handleCopyProposal()}
                            className="flex-1 sm:flex-none min-h-[38px] inline-flex items-center justify-center gap-1.5 text-xs font-display font-bold bg-[#20BD80] hover:bg-[#29D18F] text-[#050B08] px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap"
                          >
                            {copiedProposal ? (
                              <>
                                <Check className="w-3.5 h-3.5 shrink-0" />
                                <span>Copiado!</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5 shrink-0" />
                                <span>Copiar Texto</span>
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDownloadProposal("md")}
                            className="min-h-[38px] inline-flex items-center justify-center gap-1.5 text-xs font-mono bg-[#050B08] hover:bg-[#1A2F24]/60 text-[#F3F7F4] border border-[#1A2F24] hover:border-[#20BD80]/50 px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap"
                          >
                            <Download className="w-3.5 h-3.5 text-[#57DCA0] shrink-0" />
                            <span>.MD</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDownloadProposal("txt")}
                            className="min-h-[38px] inline-flex items-center justify-center gap-1.5 text-xs font-mono bg-[#050B08] hover:bg-[#1A2F24]/60 text-[#F3F7F4] border border-[#1A2F24] hover:border-[#20BD80]/50 px-3 py-1.5 rounded-lg transition cursor-pointer whitespace-nowrap"
                          >
                            <FileDown className="w-3.5 h-3.5 text-[#57DCA0] shrink-0" />
                            <span>.TXT</span>
                          </button>
                        </div>
                      </div>

                      {/* Language Selector Tabs */}
                      <div
                        role="tablist"
                        aria-label="Idioma da Proposta Técnica"
                        className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-1.5 mb-3 rounded-2xl bg-[#050B08] border border-[#1A2F24]"
                      >
                        <button
                          type="button"
                          role="tab"
                          aria-selected={proposalLang === "en"}
                          onClick={() => setProposalLang("en")}
                          className={`min-h-[38px] px-3 py-2 rounded-xl text-xs font-display font-semibold transition cursor-pointer flex items-center justify-center gap-2 ${
                            proposalLang === "en"
                              ? "bg-[#20BD80] text-[#050B08] shadow-[0_4px_14px_-4px_rgba(32,189,128,0.55)]"
                              : "text-[#8EA396] hover:text-[#F3F7F4] hover:bg-[#0B1611]"
                          }`}
                        >
                          <span>Inglês (Para Envio ao Fundo)</span>
                        </button>

                        <button
                          type="button"
                          role="tab"
                          aria-selected={proposalLang === "pt"}
                          onClick={() => setProposalLang("pt")}
                          className={`min-h-[38px] px-3 py-2 rounded-xl text-xs font-display font-semibold transition cursor-pointer flex items-center justify-center gap-2 ${
                            proposalLang === "pt"
                              ? "bg-[#20BD80] text-[#050B08] shadow-[0_4px_14px_-4px_rgba(32,189,128,0.55)]"
                              : "text-[#8EA396] hover:text-[#F3F7F4] hover:bg-[#0B1611]"
                          }`}
                        >
                          <span>Português (Revisão Comunitária)</span>
                        </button>
                      </div>

                      {isEditingProposal ? (
                        <textarea
                          rows={16}
                          value={
                            proposalLang === "pt"
                              ? editedProposalPt
                              : editedProposalEn
                          }
                          onChange={(e) => {
                            if (proposalLang === "pt") {
                              setEditedProposalPt(e.target.value);
                            } else {
                              setEditedProposalEn(e.target.value);
                            }
                          }}
                          aria-label="Editor da proposta técnica"
                          className="gb-scroll w-full rounded-2xl bg-[#050B08] border border-[#20BD80]/60 p-4 sm:p-5 text-xs sm:text-[13px] text-[#F3F7F4] font-mono leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#20BD80]/30"
                        />
                      ) : (
                        <pre
                          className={`gb-scroll w-full max-w-full max-h-[460px] overflow-y-auto overflow-x-hidden rounded-2xl bg-[#050B08] border border-[#1A2F24] p-4 sm:p-5 ${
                            largeProposalFont
                              ? "text-sm sm:text-base leading-loose"
                              : "text-xs sm:text-[13px] leading-relaxed"
                          } text-[#F3F7F4]/95 whitespace-pre-wrap break-words font-mono`}
                        >
                          {proposalLang === "pt"
                            ? matchResult.generated_proposal_pt?.trim() ||
                              "Tradução para revisão comunitária indisponível para esta proposta. Exibindo versão original em inglês:\n\n" +
                                matchResult.generated_proposal_en
                            : matchResult.generated_proposal_en}
                        </pre>
                      )}
                    </div>
                  </div>
                );
              })()
            ) : (
              <div className="gb-card rounded-3xl p-4 sm:p-6 lg:p-8 border border-[#1A2F24] h-full flex flex-col justify-between gap-6">
                <div className="space-y-3">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#57DCA0] bg-[#050B08] border border-[#1A2F24] px-2.5 py-0.5 rounded-full">
                    <Sparkles className="w-3.5 h-3.5" />
                    Passo 2 • Resultado da Análise
                  </span>
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F3F7F4]">
                    Sua recomendação e proposta técnica aparecerão aqui
                  </h2>
                  <p className="text-xs sm:text-sm text-[#8EA396] leading-relaxed">
                    Escolha um dos perfis rápidos ao lado ou descreva sua
                    organização para cruzar automaticamente com todos os fundos
                    climáticos ativos no radar.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-4 space-y-1.5">
                    <div className="font-mono text-[11px] text-[#57DCA0]">
                      01 • Compatibilidade
                    </div>
                    <p className="text-xs text-[#8EA396] leading-relaxed">
                      Identifica o edital internacional mais aderente e calcula
                      o percentual de compatibilidade.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-4 space-y-1.5">
                    <div className="font-mono text-[11px] text-[#E7BD71]">
                      02 • Proposta em Inglês
                    </div>
                    <p className="text-xs text-[#8EA396] leading-relaxed">
                      Redige uma Project Concept Note estruturada com impacto
                      local, orçamento e ODS da ONU.
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-4 space-y-1.5">
                    <div className="font-mono text-[11px] text-[#57DCA0]">
                      03 • Alerta no Celular
                    </div>
                    <p className="text-xs text-[#8EA396] leading-relaxed">
                      Notifica o líder comunitário por WhatsApp / SMS e libera
                      download em .MD e .TXT.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Full-Width Live Grants Radar (1 col mobile, 2 cols tablet, 3 cols desktop) */}
        <section
          id="radar-editais"
          className="space-y-4 sm:space-y-5 min-w-0 scroll-mt-24"
        >
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#F3F7F4] flex items-center gap-2">
                <Radar className="w-5 h-5 text-[#57DCA0] shrink-0" />
                <span>Radar de Editais Internacionais</span>
              </h2>
              <p className="text-xs sm:text-sm text-[#8EA396] mt-0.5">
                Base curada verificada em fontes oficiais e extração automática
                de editais sob demanda, traduzidos para o português.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {/* Discrete Language Selector: Português (default) | Original (Inglês) */}
              <div
                role="tablist"
                aria-label="Idioma dos Editais no Radar"
                className="inline-flex items-center p-1 rounded-xl bg-[#0B1611] border border-[#1A2F24]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={grantsLang === "pt"}
                  onClick={() => setGrantsLang("pt")}
                  className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-display font-semibold transition cursor-pointer whitespace-nowrap ${
                    grantsLang === "pt"
                      ? "bg-[#20BD80] text-[#050B08]"
                      : "text-[#8EA396] hover:text-[#F3F7F4]"
                  }`}
                >
                  Português
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={grantsLang === "en"}
                  onClick={() => setGrantsLang("en")}
                  className={`min-h-[32px] px-3 py-1 rounded-lg text-xs font-display font-semibold transition cursor-pointer whitespace-nowrap ${
                    grantsLang === "en"
                      ? "bg-[#20BD80] text-[#050B08]"
                      : "text-[#8EA396] hover:text-[#F3F7F4]"
                  }`}
                >
                  Original (Inglês)
                </button>
              </div>

              <button
                type="button"
                onClick={() => setIngestModalOpen(true)}
                className="flex-1 sm:flex-none min-h-[40px] inline-flex items-center justify-center gap-1.5 text-xs font-semibold bg-[#0B1611] hover:bg-[#20BD80]/12 text-[#57DCA0] border border-[#1A2F24] hover:border-[#20BD80]/50 px-4 py-2 rounded-xl transition cursor-pointer shrink-0"
              >
                <PlusCircle className="w-4 h-4 shrink-0" />
                <span>Adicionar Edital</span>
              </button>
            </div>
          </div>

          {/* Search + Category Filter Chips */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#8EA396] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por fundo, bioma, país ou palavra-chave (ex: mangrove, UNDP, Amazon)..."
                className="w-full min-h-[44px] rounded-xl bg-[#0B1611] border border-[#1A2F24] pl-10 pr-4 py-2.5 text-xs sm:text-sm text-[#F3F7F4] placeholder:text-[#8EA396]/70 focus:outline-none focus:border-[#20BD80] transition"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {GRANT_FILTERS.map((filter) => {
                const isActive = activeFilter === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setActiveFilter(filter.id)}
                    className={`min-h-[36px] px-3 py-1.5 rounded-full text-xs font-mono transition cursor-pointer border whitespace-nowrap ${
                      isActive
                        ? "bg-[#20BD80] text-[#050B08] border-[#20BD80] font-semibold"
                        : "bg-[#0B1611] text-[#8EA396] border-[#1A2F24] hover:border-[#20BD80]/50 hover:text-[#F3F7F4]"
                    }`}
                  >
                    {filter.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Grants Grid: 1 col mobile -> 2 cols md -> 3 cols lg */}
          {grantsLoading && grants.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="gb-card rounded-2xl p-4 sm:p-5 animate-pulse space-y-3"
                >
                  <div className="flex justify-between gap-4">
                    <div className="h-4 w-2/3 rounded bg-[#1A2F24]" />
                    <div className="h-5 w-20 rounded-full bg-[#1A2F24]" />
                  </div>
                  <div className="h-3 w-full rounded bg-[#1A2F24]/70" />
                  <div className="h-3 w-5/6 rounded bg-[#1A2F24]/50" />
                </div>
              ))}
            </div>
          ) : grantsError && grants.length === 0 ? (
            <div className="gb-card rounded-2xl p-6 text-center space-y-3 border border-red-500/30">
              <AlertTriangle className="w-6 h-6 text-red-400 mx-auto" />
              <div className="text-sm font-medium text-[#F3F7F4]">
                Não foi possível carregar os editais no momento
              </div>
              <p className="text-xs text-[#8EA396] max-w-md mx-auto break-words">
                {grantsError}
              </p>
              <button
                type="button"
                onClick={() => void refreshGrantsOnly()}
                className="min-h-[42px] inline-flex items-center gap-1.5 text-xs font-display font-bold bg-[#20BD80] hover:bg-[#29D18F] text-[#050B08] px-4 py-2 rounded-xl transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Tentar carregar novamente</span>
              </button>
            </div>
          ) : filteredGrants.length === 0 ? (
            <div className="gb-card rounded-2xl p-6 text-center space-y-2">
              <p className="text-sm text-[#F3F7F4] font-medium">
                Nenhum edital encontrado para os filtros aplicados.
              </p>
              <p className="text-xs text-[#8EA396]">
                Limpe a busca ou adicione uma nova oportunidade internacional ao
                radar.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredGrants.map((grant) => {
                const isWinner = matchResult?.matched_grant.id === grant.id;
                const displayTitle = getGrantDisplayTitle(grant, grantsLang);
                const displaySummary = getGrantDisplaySummary(
                  grant,
                  grantsLang,
                );
                const callBadge = getCallStatusBadge(grant.call_status);
                const verifyBadge = getVerificationBadge(
                  grant.verification_status,
                );

                return (
                  <article
                    key={grant.id}
                    className={`gb-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 min-w-0 transition duration-200 hover:border-[#20BD80]/55 ${
                      isWinner
                        ? "border-[#57DCA0] ring-1 ring-[#20BD80]/40"
                        : ""
                    }`}
                  >
                    <div className="space-y-2.5 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-[#57DCA0] truncate max-w-full">
                          {grant.organization}
                        </span>
                        {isWinner ? (
                          <span className="font-mono text-[10px] font-semibold bg-[#20BD80]/20 text-[#57DCA0] border border-[#20BD80]/45 px-2 py-0.5 rounded-full shrink-0">
                            ★ {matchResult.match_score}% Match
                          </span>
                        ) : (
                          <span className="font-mono text-[10px] font-semibold bg-[#E7BD71]/12 text-[#E7BD71] border border-[#E7BD71]/30 px-2 py-0.5 rounded-full max-w-full truncate">
                            {grant.funding_amount}
                          </span>
                        )}
                      </div>

                      {/* Call Status + Source Verification Badges */}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full ${callBadge.className}`}
                        >
                          {callBadge.label}
                        </span>
                        <span
                          className={`font-mono text-[10px] px-2 py-0.5 rounded-full ${verifyBadge.className}`}
                        >
                          ✓ {verifyBadge.label}
                        </span>
                      </div>

                      <h3 className="font-display text-base font-bold text-[#F3F7F4] leading-snug break-words">
                        {displayTitle}
                      </h3>

                      <p className="text-[11px] text-[#8EA396] break-words">
                        {grant.country}
                      </p>

                      <p className="text-xs sm:text-sm text-[#8EA396] leading-relaxed line-clamp-3 break-words">
                        {displaySummary}
                      </p>

                      {grant.eligibility_notes && (
                        <div className="rounded-xl bg-[#050B08] border border-[#1A2F24] px-2.5 py-2 space-y-0.5">
                          <span className="font-mono text-[10px] uppercase tracking-wider text-[#57DCA0] block">
                            Elegibilidade Oficial:
                          </span>
                          <p className="text-[11px] text-[#8EA396] line-clamp-2 leading-relaxed">
                            {grant.eligibility_notes}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="pt-3 border-t border-[#1A2F24] space-y-2.5 text-xs">
                      <div className="flex flex-col gap-1 text-[#8EA396]">
                        <span className="break-words">
                          Valor:{" "}
                          <strong className="text-[#E7BD71] font-mono">
                            {grant.funding_amount}
                          </strong>
                        </span>
                        <span className="break-words">
                          Prazo:{" "}
                          <span className="text-[#F3F7F4]">
                            {grant.deadline}
                          </span>
                        </span>
                        {grant.last_verified_at && (
                          <span className="font-mono text-[10px] text-[#8EA396]">
                            Verificado em: {grant.last_verified_at}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-0.5">
                        <button
                          type="button"
                          onClick={() => handleOpenGrantModal(grant)}
                          className="flex-1 min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#050B08] hover:bg-[#20BD80]/15 text-[#57DCA0] border border-[#1A2F24] hover:border-[#20BD80]/55 px-3 py-1.5 text-xs font-display font-semibold transition cursor-pointer whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5 shrink-0" />
                          <span>Ver Detalhes</span>
                        </button>
                      </div>

                      <a
                        href={safeExternalHref(grant.source_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#57DCA0] hover:text-[#20BD80] font-medium transition pt-0.5"
                      >
                        <span>Acessar Portal Oficial</span>
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Compact Saved Proposals History Section (GET /api/proposals) */}
        <section
          id="historico-propostas"
          className="space-y-4 min-w-0 scroll-mt-24"
        >
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#F3F7F4] flex items-center gap-2">
                <History className="w-5 h-5 text-[#57DCA0] shrink-0" />
                <span>Histórico de Propostas Geradas</span>
              </h2>
              <p className="text-xs text-[#8EA396] mt-0.5">
                Propostas técnicas de 14 seções salvas no banco de dados (com
                status de revisão, edição e proteção LGPD).
              </p>
            </div>
            <span className="font-mono text-[11px] text-[#57DCA0] bg-[#0B1611] border border-[#1A2F24] px-2.5 py-1 rounded-full self-start sm:self-auto">
              {proposals.length}{" "}
              {proposals.length === 1 ? "proposta salva" : "propostas salvas"}
            </span>
          </div>

          {proposalsLoading && proposals.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="gb-card rounded-2xl p-4 animate-pulse space-y-2.5"
                >
                  <div className="flex justify-between gap-3">
                    <div className="h-4 w-2/3 rounded bg-[#1A2F24]" />
                    <div className="h-4 w-16 rounded-full bg-[#1A2F24]" />
                  </div>
                  <div className="h-3 w-full rounded bg-[#1A2F24]/70" />
                  <div className="h-3 w-1/2 rounded bg-[#1A2F24]/50" />
                </div>
              ))}
            </div>
          ) : proposals.length === 0 ? (
            <div className="gb-card rounded-2xl p-5 text-center space-y-1">
              <p className="text-xs sm:text-sm text-[#F3F7F4] font-medium">
                Nenhuma proposta registrada no histórico ainda.
              </p>
              <p className="text-xs text-[#8EA396]">
                Gere um match no Passo 1 para salvar automaticamente sua
                primeira Project Concept Note.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {proposals.map((proposal) => {
                const isSelected = matchResult?.proposal_id === proposal.id;
                const fallbackGrant = grants.find(
                  (g) => g.id === proposal.grant_id,
                );
                const grantTitle =
                  proposal.grant_title ||
                  fallbackGrant?.title ||
                  "Edital Climático Internacional";
                const grantOrg =
                  proposal.grant_organization ||
                  fallbackGrant?.organization ||
                  "Fundo Internacional";
                const statusBadge = getProposalStatusBadge(
                  proposal.proposal_status,
                );

                return (
                  <article
                    key={proposal.id}
                    className={`gb-card rounded-2xl p-4 flex flex-col justify-between gap-3.5 min-w-0 transition ${
                      isSelected
                        ? "border-[#57DCA0] ring-1 ring-[#20BD80]/40"
                        : "hover:border-[#20BD80]/50"
                    }`}
                  >
                    <div className="space-y-2 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-medium text-[#57DCA0] truncate">
                          {grantOrg}
                        </span>
                        <span className="font-mono text-[10px] font-semibold bg-[#20BD80]/20 text-[#57DCA0] border border-[#20BD80]/40 px-2 py-0.5 rounded-full shrink-0">
                          {proposal.match_score}% Match
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full ${statusBadge.className}`}
                        >
                          {statusBadge.label}
                        </span>
                        {proposal.organization_name && (
                          <span className="text-[11px] font-semibold text-[#E7BD71] truncate max-w-full">
                            • {proposal.organization_name}
                          </span>
                        )}
                      </div>

                      <h3 className="font-display text-sm font-bold text-[#F3F7F4] leading-snug line-clamp-2 break-words">
                        {grantTitle}
                      </h3>

                      <p className="text-xs text-[#8EA396] leading-relaxed line-clamp-2 break-words">
                        {proposal.ong_profile}
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-[#1A2F24] space-y-2.5 text-[11px]">
                      <div className="flex flex-wrap items-center justify-between gap-1.5 text-[#8EA396] font-mono">
                        <span>{formatProposalDate(proposal.created_at)}</span>
                        {proposal.phone_notified ? (
                          <span className="text-[#E7BD71]">
                            Tel: {proposal.phone_notified}
                          </span>
                        ) : (
                          <span>Sem alerta SMS</span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleLoadSavedProposal(proposal)}
                          className="flex-1 min-h-[36px] inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#050B08] hover:bg-[#20BD80]/15 text-[#57DCA0] border border-[#1A2F24] hover:border-[#20BD80]/55 px-3 py-1.5 text-xs font-display font-semibold transition cursor-pointer whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5 shrink-0" />
                          <span>Visualizar Proposta</span>
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Institutional 3-Column Branded Footer */}
      <footer className="border-t border-[#1A2F24] bg-[#050B08]/95 pt-10 pb-6 text-xs text-[#8EA396]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Column 1: Brand & Mission */}
            <div className="space-y-3.5">
              <div className="flex items-center gap-2.5">
                <BrandMark className="w-9 h-9" />
                <div>
                  <span className="font-display font-bold text-base tracking-tight text-[#F3F7F4]">
                    GrantBridge <span className="text-[#57DCA0]">AI</span>
                  </span>
                  <p className="text-[11px] text-[#57DCA0] font-mono">
                    Climate Finance Bridge
                  </p>
                </div>
              </div>

              <p className="text-xs text-[#8EA396] leading-relaxed max-w-sm">
                Infraestrutura de inteligência artificial para conectar projetos
                socioambientais brasileiros a fundos climáticos internacionais.
              </p>

              <button
                type="button"
                onClick={() => setPrivacyModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#0B1611] hover:bg-[#1A2F24] border border-[#1A2F24] hover:border-[#20BD80]/40 text-[11px] font-mono text-[#57DCA0] transition cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-[#20BD80] shrink-0" />
                <span>Política de Privacidade &amp; LGPD</span>
              </button>
            </div>

            {/* Column 2: Navigation & Resources */}
            <div className="space-y-3">
              <h3 className="font-display font-semibold text-xs uppercase tracking-wider text-[#F3F7F4]">
                Navegação &amp; Recursos
              </h3>
              <ul className="space-y-2 text-xs">
                <li>
                  <a
                    href="#diagnostico-organizacao"
                    className="text-[#8EA396] hover:text-[#57DCA0] transition inline-flex items-center gap-1.5"
                  >
                    <Compass className="w-3.5 h-3.5 text-[#20BD80] shrink-0" />
                    <span>Diagnóstico da Organização</span>
                  </a>
                </li>
                <li>
                  <a
                    href="#radar-editais"
                    className="text-[#8EA396] hover:text-[#57DCA0] transition inline-flex items-center gap-1.5"
                  >
                    <Radar className="w-3.5 h-3.5 text-[#20BD80] shrink-0" />
                    <span>Radar de Editais Internacionais</span>
                  </a>
                </li>
                <li>
                  <a
                    href="#historico-propostas"
                    className="text-[#8EA396] hover:text-[#57DCA0] transition inline-flex items-center gap-1.5"
                  >
                    <History className="w-3.5 h-3.5 text-[#20BD80] shrink-0" />
                    <span>Histórico de Propostas</span>
                  </a>
                </li>
                <li className="pt-0.5">
                  <button
                    type="button"
                    onClick={() => setIngestModalOpen(true)}
                    className="text-[#57DCA0] hover:text-[#20BD80] font-medium transition inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <PlusCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>Adicionar Edital ao Radar</span>
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 3: Project & Authorship */}
            <div className="space-y-3">
              <h3 className="font-display font-semibold text-xs uppercase tracking-wider text-[#F3F7F4]">
                Projeto &amp; Autoria
              </h3>
              <div className="space-y-2 text-xs">
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="https://github.com/fau-33/grantbridge-ai"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#8EA396] hover:text-[#57DCA0] transition inline-flex items-center gap-1"
                  >
                    <span>Repositório GitHub</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                  <span className="text-[#1A2F24]">•</span>
                  <a
                    href="https://grantbridge-ai.onrender.com/api/health"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#8EA396] hover:text-[#57DCA0] transition inline-flex items-center gap-1"
                  >
                    <span>Status da API</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>

                <p className="text-xs text-[#8EA396] leading-relaxed">
                  Desenvolvido por{" "}
                  <a
                    href="https://github.com/fau-33"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#57DCA0] hover:text-[#20BD80] font-medium underline-offset-4 hover:underline transition"
                  >
                    Flávio Félix
                  </a>{" "}
                  • Equipe Solo Developer
                </p>

                <div className="pt-1">
                  <span className="inline-flex items-center font-mono text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#0B1611] border border-[#1A2F24] text-[#E7BD71]">
                    Hack Brasil 2026 — Meio Ambiente &amp; Economia Verde
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Copyright Bar */}
          <div className="pt-5 border-t border-[#1A2F24]/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-[#8EA396]">
            <span>
              © 2026 GrantBridge AI. Todos os direitos reservados.
            </span>
            <span>
              Financiamento Climático Global • Propostas Técnicas Bilingues
              (EN/PT) • Alertas Diretos
            </span>
          </div>
        </div>
      </footer>

      {/* Add Grant Modal */}
      <IngestModal
        open={ingestModalOpen}
        onClose={() => setIngestModalOpen(false)}
        onGrantIngested={() => {
          void refreshGrantsOnly();
        }}
      />

      {/* Saved Proposal Detail Modal */}
      {selectedModalProposal &&
        (() => {
          const fallbackGrant = grants.find(
            (g) => g.id === selectedModalProposal.grant_id,
          );
          const modalGrantTitle =
            selectedModalProposal.grant_title ||
            fallbackGrant?.title ||
            "Edital Climático Internacional";
          const modalGrantOrg =
            selectedModalProposal.grant_organization ||
            fallbackGrant?.organization ||
            "Fundo Internacional";
          const activeModalText = getModalActiveProposalText(
            selectedModalProposal,
          );
          const modalStatusBadge = getProposalStatusBadge(
            selectedModalProposal.proposal_status,
          );

          return (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="proposal-modal-title"
              onClick={() => {
                if (
                  typeof window !== "undefined" &&
                  "speechSynthesis" in window
                ) {
                  window.speechSynthesis.cancel();
                }
                setIsSpeaking(false);
                setIsEditingModalProposal(false);
                setSelectedModalProposal(null);
              }}
              className="fixed inset-0 z-50 bg-[#050B08]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-4xl rounded-3xl bg-[#0B1611] border border-[#20BD80]/45 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.9)] p-4 sm:p-6 lg:p-7 max-h-[92vh] flex flex-col justify-between gap-4 overflow-hidden"
              >
                {/* Modal Header */}
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#1A2F24]">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#57DCA0]">
                        {modalGrantOrg}
                      </span>
                      <span className="font-mono text-[11px] font-semibold bg-[#20BD80]/20 text-[#57DCA0] border border-[#20BD80]/45 px-2.5 py-0.5 rounded-full">
                        ★ {selectedModalProposal.match_score}% Match
                      </span>
                      <span
                        className={`font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full ${modalStatusBadge.className}`}
                      >
                        {modalStatusBadge.label}
                      </span>
                      <span className="font-mono text-[11px] text-[#8EA396]">
                        {formatProposalDate(selectedModalProposal.created_at)}
                      </span>
                      {selectedModalProposal.phone_notified && (
                        <span className="font-mono text-[11px] text-[#E7BD71]">
                          • Tel: {selectedModalProposal.phone_notified}
                        </span>
                      )}
                    </div>
                    <h2
                      id="proposal-modal-title"
                      className="font-display text-lg sm:text-xl font-bold text-[#F3F7F4] leading-snug break-words"
                    >
                      {modalGrantTitle}
                    </h2>
                    {selectedModalProposal.organization_name && (
                      <p className="text-xs text-[#E7BD71]">
                        Proponente:{" "}
                        <strong className="text-[#F3F7F4]">
                          {selectedModalProposal.organization_name}
                        </strong>
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (
                        typeof window !== "undefined" &&
                        "speechSynthesis" in window
                      ) {
                        window.speechSynthesis.cancel();
                      }
                      setIsSpeaking(false);
                      setIsEditingModalProposal(false);
                      setSelectedModalProposal(null);
                    }}
                    aria-label="Fechar modal da proposta"
                    className="w-9 h-9 rounded-xl bg-[#050B08] border border-[#1A2F24] hover:border-[#20BD80]/50 text-[#8EA396] hover:text-[#F3F7F4] inline-flex items-center justify-center transition cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Modal Scrollable Body */}
                <div className="gb-scroll overflow-y-auto space-y-4 pr-1">
                  {/* Organization Profile & Workflow Status Selector */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                    <div className="sm:col-span-7 rounded-2xl bg-[#050B08] border border-[#1A2F24] p-3.5 space-y-1">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#57DCA0]">
                        Perfil Completo da Organização Analisada
                      </div>
                      <p className="text-xs text-[#F3F7F4]/90 leading-relaxed break-words">
                        {selectedModalProposal.ong_profile}
                      </p>
                    </div>

                    <div className="sm:col-span-5 rounded-2xl bg-[#050B08] border border-[#1A2F24] p-3.5 space-y-2">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#E7BD71]">
                        Status do Fluxo de Trabalho
                      </div>
                      <select
                        aria-label="Alterar status da proposta"
                        value={selectedModalProposal.proposal_status || "draft"}
                        onChange={(e) =>
                          void handleChangeProposalStatus(
                            selectedModalProposal.id,
                            e.target.value as
                              | "draft"
                              | "community_review"
                              | "ready_to_submit",
                          )
                        }
                        className="w-full min-h-[36px] rounded-xl bg-[#0B1611] border border-[#1A2F24] px-3 py-1.5 text-xs text-[#F3F7F4] focus:outline-none focus:border-[#20BD80] transition cursor-pointer"
                      >
                        <option value="draft">Rascunho Gerado</option>
                        <option value="community_review">
                          Em Revisão Comunitária
                        </option>
                        <option value="ready_to_submit">
                          Pronta para Submissão
                        </option>
                      </select>
                      <p className="text-[11px] text-[#8EA396] leading-relaxed">
                        Compatibilidade de{" "}
                        <strong className="text-[#57DCA0]">
                          {selectedModalProposal.match_score}%
                        </strong>{" "}
                        com {modalGrantOrg}.
                      </p>
                    </div>
                  </div>

                  {/* Toolbar: Edit / Save / Speech / Font Size / Copy / .MD / .TXT */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#57DCA0] shrink-0" />
                      <span className="font-display font-semibold text-xs sm:text-sm text-[#F3F7F4]">
                        Project Concept Note (14 Seções)
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {isEditingModalProposal ? (
                        <>
                          <button
                            type="button"
                            onClick={() => void handleSaveModalProposalEdit()}
                            disabled={savingProposalEdit}
                            className="min-h-[36px] inline-flex items-center justify-center gap-1.5 text-xs font-display font-bold bg-[#20BD80] hover:bg-[#29D18F] text-[#050B08] px-3 py-1.5 rounded-lg transition cursor-pointer disabled:opacity-50"
                          >
                            {savingProposalEdit ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                            ) : (
                              <Save className="w-3.5 h-3.5 shrink-0" />
                            )}
                            <span>Salvar Edição</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setModalEditedEn(
                                selectedModalProposal.generated_proposal_en,
                              );
                              setModalEditedPt(
                                selectedModalProposal.generated_proposal_pt ||
                                  "",
                              );
                              setIsEditingModalProposal(false);
                            }}
                            className="min-h-[36px] inline-flex items-center justify-center text-xs font-display font-semibold bg-[#050B08] hover:bg-[#1A2F24]/60 text-[#8EA396] border border-[#1A2F24] px-3 py-1.5 rounded-lg transition cursor-pointer"
                          >
                            Cancelar
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setModalEditedEn(
                              selectedModalProposal.generated_proposal_en,
                            );
                            setModalEditedPt(
                              selectedModalProposal.generated_proposal_pt ||
                                buildPortugueseReviewFromProposal(
                                  selectedModalProposal,
                                  modalGrantTitle,
                                  modalGrantOrg,
                                ),
                            );
                            setIsEditingModalProposal(true);
                          }}
                          className="min-h-[36px] inline-flex items-center justify-center gap-1.5 text-xs font-display font-semibold bg-[#050B08] hover:bg-[#1A2F24]/60 text-[#E7BD71] border border-[#E7BD71]/35 px-3 py-1.5 rounded-lg transition cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5 shrink-0" />
                          <span>Editar Documento</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() =>
                          handleToggleSpeech(activeModalText, modalLang)
                        }
                        aria-pressed={isSpeaking}
                        className={`min-h-[36px] inline-flex items-center justify-center gap-1.5 text-xs font-display font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer border ${
                          isSpeaking
                            ? "bg-[#E7BD71] text-[#050B08] border-[#E7BD71]"
                            : "bg-[#050B08] hover:bg-[#1A2F24]/60 text-[#57DCA0] border-[#1A2F24]"
                        }`}
                      >
                        {isSpeaking ? (
                          <>
                            <VolumeX className="w-3.5 h-3.5 shrink-0" />
                            <span>Parar Áudio</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Ouvir Proposta</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setLargeProposalFont((prev) => !prev)}
                        aria-pressed={largeProposalFont}
                        title="Alternar fonte ampliada para baixa visão"
                        className={`min-h-[36px] inline-flex items-center justify-center text-xs font-mono px-2.5 py-1.5 rounded-lg transition cursor-pointer border ${
                          largeProposalFont
                            ? "bg-[#20BD80]/20 text-[#57DCA0] border-[#20BD80]/50 font-bold"
                            : "bg-[#050B08] hover:bg-[#1A2F24]/60 text-[#8EA396] border-[#1A2F24]"
                        }`}
                      >
                        <span>A+</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          void handleCopyModalProposal(selectedModalProposal)
                        }
                        className="min-h-[36px] inline-flex items-center justify-center gap-1.5 text-xs font-display font-bold bg-[#20BD80] hover:bg-[#29D18F] text-[#050B08] px-3 py-1.5 rounded-lg transition cursor-pointer"
                      >
                        {copiedModalProposal ? (
                          <>
                            <Check className="w-3.5 h-3.5 shrink-0" />
                            <span>Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5 shrink-0" />
                            <span>Copiar Texto</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleDownloadModalProposal(
                            selectedModalProposal,
                            "md",
                          )
                        }
                        className="min-h-[36px] inline-flex items-center justify-center gap-1.5 text-xs font-mono bg-[#050B08] hover:bg-[#1A2F24]/60 text-[#F3F7F4] border border-[#1A2F24] px-3 py-1.5 rounded-lg transition cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5 text-[#57DCA0] shrink-0" />
                        <span>.MD</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleDownloadModalProposal(
                            selectedModalProposal,
                            "txt",
                          )
                        }
                        className="min-h-[36px] inline-flex items-center justify-center gap-1.5 text-xs font-mono bg-[#050B08] hover:bg-[#1A2F24]/60 text-[#F3F7F4] border border-[#1A2F24] px-3 py-1.5 rounded-lg transition cursor-pointer"
                      >
                        <FileDown className="w-3.5 h-3.5 text-[#57DCA0] shrink-0" />
                        <span>.TXT</span>
                      </button>
                    </div>
                  </div>

                  {/* Modal Language Tabs */}
                  <div
                    role="tablist"
                    aria-label="Idioma da Proposta no Modal"
                    className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#050B08] border border-[#1A2F24]"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={modalLang === "en"}
                      onClick={() => setModalLang("en")}
                      className={`min-h-[38px] px-3 py-2 rounded-xl text-xs font-display font-semibold transition cursor-pointer ${
                        modalLang === "en"
                          ? "bg-[#20BD80] text-[#050B08]"
                          : "text-[#8EA396] hover:text-[#F3F7F4] hover:bg-[#0B1611]"
                      }`}
                    >
                      Inglês (Para Envio ao Fundo)
                    </button>

                    <button
                      type="button"
                      role="tab"
                      aria-selected={modalLang === "pt"}
                      onClick={() => setModalLang("pt")}
                      className={`min-h-[38px] px-3 py-2 rounded-xl text-xs font-display font-semibold transition cursor-pointer ${
                        modalLang === "pt"
                          ? "bg-[#20BD80] text-[#050B08]"
                          : "text-[#8EA396] hover:text-[#F3F7F4] hover:bg-[#0B1611]"
                      }`}
                    >
                      Português (Revisão Comunitária)
                    </button>
                  </div>

                  {isEditingModalProposal ? (
                    <textarea
                      rows={14}
                      aria-label={
                        modalLang === "pt"
                          ? "Editor da proposta em português no modal"
                          : "Editor da proposta em inglês no modal"
                      }
                      value={modalLang === "pt" ? modalEditedPt : modalEditedEn}
                      onChange={(e) => {
                        if (modalLang === "pt") {
                          setModalEditedPt(e.target.value);
                        } else {
                          setModalEditedEn(e.target.value);
                        }
                      }}
                      className={`gb-scroll w-full max-h-[340px] rounded-2xl bg-[#050B08] border border-[#20BD80] p-4 ${
                        largeProposalFont
                          ? "text-sm sm:text-base leading-loose"
                          : "text-xs sm:text-[13px] leading-relaxed"
                      } text-[#F3F7F4] font-mono focus:outline-none`}
                    />
                  ) : (
                    <pre
                      className={`gb-scroll w-full max-h-[340px] overflow-y-auto rounded-2xl bg-[#050B08] border border-[#1A2F24] p-4 ${
                        largeProposalFont
                          ? "text-sm sm:text-base leading-loose"
                          : "text-xs sm:text-[13px] leading-relaxed"
                      } text-[#F3F7F4]/95 whitespace-pre-wrap break-words font-mono`}
                    >
                      {activeModalText}
                    </pre>
                  )}
                </div>

                {/* Modal Footer with Delete & Close */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#1A2F24]">
                  <button
                    type="button"
                    onClick={() => requestDeleteProposal(selectedModalProposal)}
                    disabled={deletingProposalId === selectedModalProposal.id}
                    className="min-h-[38px] border border-red-500/25 bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:border-red-500/40 rounded-lg px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                  >
                    {deletingProposalId === selectedModalProposal.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5 shrink-0" />
                    )}
                    <span>Excluir</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (
                        typeof window !== "undefined" &&
                        "speechSynthesis" in window
                      ) {
                        window.speechSynthesis.cancel();
                      }
                      setIsSpeaking(false);
                      setIsEditingModalProposal(false);
                      setSelectedModalProposal(null);
                    }}
                    className="min-h-[40px] inline-flex items-center justify-center px-5 py-2 rounded-xl bg-[#050B08] hover:bg-[#1A2F24] text-[#F3F7F4] border border-[#1A2F24] text-xs font-display font-semibold transition cursor-pointer"
                  >
                    Fechar
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      {/* Custom Delete Confirmation Modal (replaces browser window.confirm) */}
      {proposalToDelete &&
        (() => {
          const fallbackGrant = grants.find(
            (g) => g.id === proposalToDelete.grant_id,
          );
          const deleteGrantTitle =
            proposalToDelete.grant_title ||
            fallbackGrant?.title ||
            "Edital Climático Internacional";
          const deleteGrantOrg =
            proposalToDelete.grant_organization ||
            fallbackGrant?.organization ||
            "Fundo Internacional";
          const isDeleting = deletingProposalId === proposalToDelete.id;

          return (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-confirm-modal-title"
              onClick={() => {
                if (!isDeleting) {
                  setProposalToDelete(null);
                }
              }}
              className="fixed inset-0 z-[60] bg-[#050B08]/80 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl bg-[#0B1611] border border-[#1A2F24] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.9)] p-5 sm:p-6 space-y-5"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <h2
                      id="delete-confirm-modal-title"
                      className="font-display text-base sm:text-lg font-bold text-[#F3F7F4]"
                    >
                      Excluir proposta do histórico?
                    </h2>
                    <p className="text-xs text-[#8EA396] leading-relaxed break-words">
                      Você está prestes a remover a proposta para{" "}
                      <strong className="text-[#F3F7F4]">
                        {deleteGrantTitle}
                      </strong>{" "}
                      ({deleteGrantOrg}). Esta ação é permanente e não poderá
                      ser desfeita.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#1A2F24]">
                  <button
                    type="button"
                    onClick={() => setProposalToDelete(null)}
                    disabled={isDeleting}
                    className="min-h-[38px] px-4 py-2 rounded-xl bg-[#050B08] hover:bg-[#1A2F24]/70 text-[#F3F7F4] border border-[#1A2F24] text-xs font-display font-semibold transition cursor-pointer disabled:opacity-50"
                  >
                    Cancelar
                  </button>

                  <button
                    type="button"
                    onClick={() => void confirmDeleteProposal()}
                    disabled={isDeleting}
                    className="min-h-[38px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-display font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                  >
                    {isDeleting ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                        <span>Excluindo...</span>
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Sim, excluir</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      {/* Grant Detail Modal (selectedGrantModal) */}
      {selectedGrantModal &&
        (() => {
          const modalGrantTitle = getGrantDisplayTitle(
            selectedGrantModal,
            grantModalLang,
          );
          const modalGrantSummary = getGrantDisplaySummary(
            selectedGrantModal,
            grantModalLang,
          );
          const isCustomGrant = selectedGrantModal.id > 6;
          const callBadge = getCallStatusBadge(selectedGrantModal.call_status);
          const verifyBadge = getVerificationBadge(
            selectedGrantModal.verification_status,
          );
          const speechText = `${modalGrantTitle}. ${selectedGrantModal.organization}. ${modalGrantSummary}`;

          return (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="grant-detail-modal-title"
              onClick={() => {
                if (
                  typeof window !== "undefined" &&
                  "speechSynthesis" in window
                ) {
                  window.speechSynthesis.cancel();
                }
                setIsSpeaking(false);
                setSelectedGrantModal(null);
              }}
              className="fixed inset-0 z-50 bg-[#050B08]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-3xl rounded-3xl bg-[#0B1611] border border-[#20BD80]/45 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.9)] p-4 sm:p-6 lg:p-7 max-h-[92vh] flex flex-col justify-between gap-4 overflow-hidden"
              >
                {/* Modal Header */}
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#1A2F24]">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-[#57DCA0]">
                        {selectedGrantModal.organization}
                      </span>
                      <span className="font-mono text-[11px] font-semibold bg-[#E7BD71]/12 text-[#E7BD71] border border-[#E7BD71]/35 px-2.5 py-0.5 rounded-full">
                        {selectedGrantModal.funding_amount}
                      </span>
                      <span
                        className={`font-mono text-[10px] font-semibold px-2 py-0.5 rounded-full ${callBadge.className}`}
                      >
                        {callBadge.label}
                      </span>
                      <span
                        className={`font-mono text-[10px] px-2 py-0.5 rounded-full ${verifyBadge.className}`}
                      >
                        ✓ {verifyBadge.label}
                      </span>
                    </div>
                    <h2
                      id="grant-detail-modal-title"
                      className="font-display text-lg sm:text-xl font-bold text-[#F3F7F4] leading-snug break-words"
                    >
                      {modalGrantTitle}
                    </h2>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#8EA396]">
                      <span>
                        Abrangência / País Doador:{" "}
                        <strong className="text-[#F3F7F4]">
                          {selectedGrantModal.country}
                        </strong>
                      </span>
                      {selectedGrantModal.last_verified_at && (
                        <span className="font-mono text-[11px] text-[#57DCA0]">
                          • Última verificação oficial:{" "}
                          {selectedGrantModal.last_verified_at}
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (
                        typeof window !== "undefined" &&
                        "speechSynthesis" in window
                      ) {
                        window.speechSynthesis.cancel();
                      }
                      setIsSpeaking(false);
                      setSelectedGrantModal(null);
                    }}
                    aria-label="Fechar modal de detalhes do edital"
                    className="w-9 h-9 rounded-xl bg-[#050B08] border border-[#1A2F24] hover:border-[#20BD80]/50 text-[#8EA396] hover:text-[#F3F7F4] inline-flex items-center justify-center transition cursor-pointer shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Modal Scrollable Content */}
                <div className="gb-scroll overflow-y-auto space-y-4 pr-1">
                  {/* Toolbar: Language Tabs + Ouvir Edital + Fonte A+ */}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                    <div
                      role="tablist"
                      aria-label="Idioma dos Detalhes do Edital"
                      className="inline-flex items-center p-1 rounded-xl bg-[#050B08] border border-[#1A2F24]"
                    >
                      <button
                        type="button"
                        role="tab"
                        aria-selected={grantModalLang === "pt"}
                        onClick={() => setGrantModalLang("pt")}
                        className={`min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-display font-semibold transition cursor-pointer ${
                          grantModalLang === "pt"
                            ? "bg-[#20BD80] text-[#050B08]"
                            : "text-[#8EA396] hover:text-[#F3F7F4]"
                        }`}
                      >
                        Português
                      </button>
                      <button
                        type="button"
                        role="tab"
                        aria-selected={grantModalLang === "en"}
                        onClick={() => setGrantModalLang("en")}
                        className={`min-h-[34px] px-3.5 py-1.5 rounded-lg text-xs font-display font-semibold transition cursor-pointer ${
                          grantModalLang === "en"
                            ? "bg-[#20BD80] text-[#050B08]"
                            : "text-[#8EA396] hover:text-[#F3F7F4]"
                        }`}
                      >
                        Original (Inglês)
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void handleReverifyGrant(selectedGrantModal)
                        }
                        disabled={verifyingGrantId === selectedGrantModal.id}
                        className="min-h-[36px] inline-flex items-center justify-center gap-1.5 text-xs font-display font-semibold px-3 py-1.5 rounded-lg bg-[#050B08] hover:bg-[#1A2F24]/60 text-[#57DCA0] border border-[#1A2F24] transition cursor-pointer disabled:opacity-50"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 shrink-0 ${verifyingGrantId === selectedGrantModal.id ? "animate-spin" : ""}`}
                        />
                        <span>Confirmar Verificação Hoje</span>
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          handleToggleSpeech(speechText, grantModalLang)
                        }
                        aria-pressed={isSpeaking}
                        className={`min-h-[36px] inline-flex items-center justify-center gap-1.5 text-xs font-display font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer border ${
                          isSpeaking
                            ? "bg-[#E7BD71] text-[#050B08] border-[#E7BD71]"
                            : "bg-[#050B08] hover:bg-[#1A2F24]/60 text-[#57DCA0] border-[#1A2F24]"
                        }`}
                      >
                        {isSpeaking ? (
                          <>
                            <VolumeX className="w-3.5 h-3.5 shrink-0" />
                            <span>Parar Áudio</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3.5 h-3.5 shrink-0" />
                            <span>Ouvir Edital</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setLargeProposalFont((prev) => !prev)}
                        aria-pressed={largeProposalFont}
                        title="Alternar fonte ampliada para baixa visão"
                        className={`min-h-[36px] inline-flex items-center justify-center text-xs font-mono px-2.5 py-1.5 rounded-lg transition cursor-pointer border ${
                          largeProposalFont
                            ? "bg-[#20BD80]/20 text-[#57DCA0] border-[#20BD80]/50 font-bold"
                            : "bg-[#050B08] hover:bg-[#1A2F24]/60 text-[#8EA396] border-[#1A2F24]"
                        }`}
                      >
                        <span>Fonte A+</span>
                      </button>
                    </div>
                  </div>

                  {/* Summary Box */}
                  <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-4 sm:p-5 space-y-2.5">
                    <div className="font-mono text-[10px] uppercase tracking-wider text-[#57DCA0]">
                      {grantModalLang === "pt"
                        ? "Resumo do Edital (Português)"
                        : "Grant Summary (Original English)"}
                    </div>
                    <p
                      className={`${
                        largeProposalFont
                          ? "text-sm sm:text-base leading-loose"
                          : "text-xs sm:text-sm leading-relaxed"
                      } text-[#F3F7F4]/95 break-words`}
                    >
                      {modalGrantSummary}
                    </p>
                  </div>

                  {/* Authentic Eligibility Notes Box */}
                  {selectedGrantModal.eligibility_notes && (
                    <div className="rounded-2xl bg-[#050B08] border border-[#20BD80]/30 p-4 space-y-1.5">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#E7BD71]">
                        Requisitos Reais de Elegibilidade da Fonte Oficial
                      </div>
                      <p className="text-xs text-[#F3F7F4]/90 leading-relaxed break-words">
                        {selectedGrantModal.eligibility_notes}
                      </p>
                    </div>
                  )}

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-3.5">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#8EA396]">
                        Faixa de Financiamento
                      </div>
                      <div className="font-display font-bold text-sm text-[#E7BD71] mt-1">
                        {selectedGrantModal.funding_amount}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-3.5">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#8EA396]">
                        Prazo / Ciclo
                      </div>
                      <div className="font-display font-semibold text-sm text-[#F3F7F4] mt-1">
                        {selectedGrantModal.deadline}
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-3.5">
                      <div className="font-mono text-[10px] uppercase tracking-wider text-[#8EA396]">
                        Origem / Escopo
                      </div>
                      <div className="font-display font-semibold text-sm text-[#57DCA0] mt-1">
                        {selectedGrantModal.country}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Modal Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#1A2F24]">
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={safeExternalHref(selectedGrantModal.source_url)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#050B08] hover:bg-[#1A2F24]/70 text-[#57DCA0] border border-[#1A2F24] hover:border-[#20BD80]/50 text-xs font-display font-semibold transition"
                    >
                      <span>Acessar Portal Oficial</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>

                    {isCustomGrant && (
                      <button
                        type="button"
                        onClick={() => requestDeleteGrant(selectedGrantModal)}
                        disabled={deletingGrantId === selectedGrantModal.id}
                        className="min-h-[40px] border border-red-500/25 bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:border-red-500/40 rounded-lg px-3 py-1.5 text-xs font-medium inline-flex items-center gap-1.5 transition cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Excluir</span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (
                        typeof window !== "undefined" &&
                        "speechSynthesis" in window
                      ) {
                        window.speechSynthesis.cancel();
                      }
                      setIsSpeaking(false);
                      setSelectedGrantModal(null);
                      window.setTimeout(() => {
                        document
                          .getElementById("diagnostico-organizacao")
                          ?.scrollIntoView({
                            behavior: "smooth",
                            block: "start",
                          });
                      }, 80);
                    }}
                    className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#20BD80] hover:bg-[#29D18F] text-[#050B08] text-xs font-display font-bold transition cursor-pointer shadow-[0_8px_20px_-8px_rgba(32,189,128,0.65)]"
                  >
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
                    <span>Diagnosticar ONG para este Edital</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })()}

      {/* LGPD Privacy Policy Modal */}
      <PrivacyPolicyModal
        open={privacyModalOpen}
        onClose={() => setPrivacyModalOpen(false)}
      />

      {/* Custom Grant Delete Confirmation Modal (grantToDelete) */}
      {grantToDelete &&
        (() => {
          const deleteTitle = getGrantDisplayTitle(grantToDelete, grantsLang);
          const isDeletingGrant = deletingGrantId === grantToDelete.id;

          return (
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby="delete-grant-confirm-modal-title"
              onClick={() => {
                if (!isDeletingGrant) {
                  setGrantToDelete(null);
                }
              }}
              className="fixed inset-0 z-[60] bg-[#050B08]/80 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-md rounded-2xl bg-[#0B1611] border border-[#1A2F24] shadow-[0_24px_64px_-16px_rgba(0,0,0,0.9)] p-5 sm:p-6 space-y-5"
              >
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>

                  <div className="space-y-1.5 min-w-0">
                    <h2
                      id="delete-grant-confirm-modal-title"
                      className="font-display text-base sm:text-lg font-bold text-[#F3F7F4]"
                    >
                      Excluir edital do radar?
                    </h2>
                    <p className="text-xs text-[#8EA396] leading-relaxed break-words">
                      Você está prestes a remover o edital{" "}
                      <strong className="text-[#F3F7F4]">{deleteTitle}</strong>{" "}
                      ({grantToDelete.organization}). Esta ação é permanente e
                      não poderá ser desfeita.
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#1A2F24]">
                  <button
                    type="button"
                    onClick={() => setGrantToDelete(null)}
                    disabled={isDeletingGrant}
                    className="min-h-[38px] px-4 py-2 rounded-xl bg-[#050B08] hover:bg-[#1A2F24]/70 text-[#F3F7F4] border border-[#1A2F24] text-xs font-display font-semibold transition cursor-pointer disabled:opacity-50"
                  >
                    Cancelar
                  </button>

                  <button
                    type="button"
                    onClick={() => void confirmDeleteGrant()}
                    disabled={isDeletingGrant}
                    className="min-h-[38px] px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-display font-semibold inline-flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-60"
                  >
                    {isDeletingGrant ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                        <span>Excluindo...</span>
                      </>
                    ) : (
                      <>
                        <Trash2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Sim, excluir</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
    </div>
  );
}
