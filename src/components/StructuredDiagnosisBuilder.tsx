"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  SlidersHorizontal,
} from "lucide-react";

export interface StructuredDiagnosisData {
  organizationName: string;
  organizationType: string;
  stateMunicipality: string;
  biomeRegion: string;
  environmentalProblem: string;
  activitiesPerformed: string;
  targetAudience: string;
  beneficiariesCount: string;
  projectObjectives: string;
  expectedOutcomes: string;
  estimatedBudget: string;
  priorExperience: string;
}

export const EMPTY_DIAGNOSIS_DATA: StructuredDiagnosisData = {
  organizationName: "",
  organizationType: "",
  stateMunicipality: "",
  biomeRegion: "",
  environmentalProblem: "",
  activitiesPerformed: "",
  targetAudience: "",
  beneficiariesCount: "",
  projectObjectives: "",
  expectedOutcomes: "",
  estimatedBudget: "",
  priorExperience: "",
};

export const PRESET_DIAGNOSIS_DATA: Record<string, StructuredDiagnosisData> = {
  manguezais: {
    organizationName: "Associação Comunitária das Marisqueiras da Baía",
    organizationType: "Associação Comunitária / Pescadores Artesanais",
    stateMunicipality: "Salvador e Ilha de Maré — BA",
    biomeRegion: "Zona Costeira e Marinha / Mata Atlântica",
    environmentalProblem:
      "Degradação de 18 hectares de manguezais por pressão urbana, assoreamento e perda de estoques pesqueiros de mariscos e crustáceos.",
    activitiesPerformed:
      "Implantação de viveiro comunitário de mudas nativas (Rhizophora mangle), mutirões de replantio e monitoramento participativo da água.",
    targetAudience: "Marisqueiras, pescadores artesanais e jovens costeiros",
    beneficiariesCount: "45 famílias diretamente (cerca de 180 pessoas)",
    projectObjectives:
      "Restaurar 18 hectares de manguezais degradados em 12 meses e fortalecer a governança comunitária sobre o território pesqueiro.",
    expectedOutcomes:
      "Plantio de 25.000 propágulos de mangue, recuperação da fauna estuarina e incremento de renda verde para 45 famílias.",
    estimatedBudget: "US$ 22,000 (~R$ 110.000 para 12 meses)",
    priorExperience:
      "5 anos de atuação local com CNPJ ativo, parcerias com universidades públicas da Bahia e 2 projetos comunitários concluídos.",
  },
  reciclagem: {
    organizationName: "Cooperativa Recicla Vida & Clima",
    organizationType: "Cooperativa de Catadores e Economia Circular",
    stateMunicipality: "Região Metropolitana de Recife — PE",
    biomeRegion: "Ecossistema Urbano e Estuarino Costeiro",
    environmentalProblem:
      "Descarte inadequado de resíduos sólidos plásticos em canais urbanos e emissão de metano em aterros sanitários.",
    activitiesPerformed:
      "Coleta seletiva solidária porta a porta, triagem mecanizada de recicláveis e educação ambiental em escolas públicas.",
    targetAudience:
      "Catadores e catadoras de materiais recicláveis (70% mulheres chefes de família)",
    beneficiariesCount: "38 cooperados diretos e 1.200 moradores atendidos",
    projectObjectives:
      "Adquirir prensa hidráulica e balança digital para ampliar em 60% a capacidade de triagem e reduzir resíduos enviados a aterro.",
    expectedOutcomes:
      "Desvio de 420 toneladas/ano de resíduos plásticos e orgânicos, evitando emissões de GEE e elevando a renda mensal das catadoras.",
    estimatedBudget: "US$ 45,000 (~R$ 225.000 para 12 meses)",
    priorExperience:
      "8 anos de operação formal como cooperativa registrada, convênios municipais de coleta seletiva e prestação de contas auditada.",
  },
  agrofloresta: {
    organizationName: "Instituto Agroflorestal Guardiões da Floresta",
    organizationType: "ONG / Associação de Produtores Extrativistas",
    stateMunicipality: "Santarém e Belterra — PA",
    biomeRegion: "Amazônia Brasileira",
    environmentalProblem:
      "Pressão de desmatamento, degradação de nascentes e baixa agregação de valor nas cadeias da sociobiodiversidade.",
    activitiesPerformed:
      "Implantação de Sistemas Agroflorestais (SAFs) sintrópicos, recuperação de matas ciliares e beneficiamento comunitário de açaí, cacau nativo e castanha.",
    targetAudience:
      "Agricultores familiares, jovens rurais e lideranças agroextrativistas",
    beneficiariesCount: "60 famílias produtoras rurais (240 beneficiários)",
    projectObjectives:
      "Recuperar 40 hectares de áreas alteradas com agrofloresta biodiversa e estruturar unidade comunitária de bioeconomia.",
    expectedOutcomes:
      "40 hectares em regeneração produtiva, 6 nascentes protegidas e aumento de 35% na renda familiar com floresta em pé.",
    estimatedBudget: "US$ 85,000 (~R$ 425.000 para 18 meses)",
    priorExperience:
      "6 anos de experiência na Amazônia com projetos financiados por fundos socioambientais nacionais e assistência técnica rural.",
  },
};

export function compileDiagnosisToProfile(data: StructuredDiagnosisData): string {
  const parts: string[] = [];
  if (data.organizationName.trim()) {
    parts.push(`Organização: ${data.organizationName.trim()}.`);
  }
  if (data.organizationType.trim()) {
    parts.push(`Tipo: ${data.organizationType.trim()}.`);
  }
  if (data.stateMunicipality.trim() || data.biomeRegion.trim()) {
    parts.push(
      `Localização e Bioma: ${[data.stateMunicipality.trim(), data.biomeRegion.trim()].filter(Boolean).join(" — ")}.`,
    );
  }
  if (data.environmentalProblem.trim()) {
    parts.push(`Problema Ambiental: ${data.environmentalProblem.trim()}`);
  }
  if (data.activitiesPerformed.trim()) {
    parts.push(`Atividades Realizadas: ${data.activitiesPerformed.trim()}`);
  }
  if (data.targetAudience.trim() || data.beneficiariesCount.trim()) {
    parts.push(
      `Público e Beneficiários: ${[data.targetAudience.trim(), data.beneficiariesCount.trim()].filter(Boolean).join(" — ")}.`,
    );
  }
  if (data.projectObjectives.trim()) {
    parts.push(`Objetivos do Projeto: ${data.projectObjectives.trim()}`);
  }
  if (data.expectedOutcomes.trim()) {
    parts.push(`Resultados Esperados: ${data.expectedOutcomes.trim()}`);
  }
  if (data.estimatedBudget.trim()) {
    parts.push(`Orçamento Estimado: ${data.estimatedBudget.trim()}.`);
  }
  if (data.priorExperience.trim()) {
    parts.push(`Experiência Anterior: ${data.priorExperience.trim()}`);
  }
  return parts.join("\n");
}

interface StructuredDiagnosisBuilderProps {
  data: StructuredDiagnosisData;
  onChange: (updated: StructuredDiagnosisData) => void;
  disabled?: boolean;
  freeTextLength: number;
}

export function StructuredDiagnosisBuilder({
  data,
  onChange,
  disabled = false,
  freeTextLength,
}: StructuredDiagnosisBuilderProps) {
  const [expanded, setExpanded] = useState(true);

  const trackedFields: (keyof StructuredDiagnosisData)[] = [
    "organizationType",
    "stateMunicipality",
    "biomeRegion",
    "environmentalProblem",
    "activitiesPerformed",
    "targetAudience",
    "beneficiariesCount",
    "projectObjectives",
    "expectedOutcomes",
    "estimatedBudget",
    "priorExperience",
  ];

  const filledStructuredCount = trackedFields.filter(
    (key) => data[key].trim().length >= 2,
  ).length;

  const completenessPct =
    filledStructuredCount > 0
      ? Math.min(100, Math.round((filledStructuredCount / trackedFields.length) * 100))
      : freeTextLength >= 180
        ? 75
        : freeTextLength >= 60
          ? 45
          : freeTextLength >= 15
            ? 25
            : 0;

  function updateField(field: keyof StructuredDiagnosisData, value: string) {
    onChange({
      ...data,
      [field]: value,
    });
  }

  return (
    <div className="space-y-3 mb-4">
      {/* Completeness Indicator Bar */}
      <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-3.5 space-y-2">
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="font-mono text-[11px] text-[#57DCA0] flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#20BD80] shrink-0" />
            <span>Qualidade do Diagnóstico para Editais Internacionais</span>
          </span>
          <span className="font-mono text-xs font-bold text-[#F3F7F4]">
            {completenessPct}%
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-[#0B1611] overflow-hidden border border-[#1A2F24]">
          <div
            className="h-full bg-gradient-to-r from-[#20BD80] to-[#57DCA0] transition-all duration-300"
            style={{ width: `${completenessPct}%` }}
          />
        </div>
        <p className="text-[11px] text-[#8EA396] flex items-start gap-1.5 leading-snug">
          <Info className="w-3.5 h-3.5 text-[#E7BD71] shrink-0 mt-0.5" />
          <span>
            {completenessPct === 100
              ? "Diagnóstico completo! Sua proposta técnica será gerada com todos os indicadores estruturados exigidos pelos fundos internacionais."
              : "Complete informações como bioma, número de beneficiários, orçamento estimado e histórico da organização para gerar uma proposta mais precisa e aumentar suas chances de aprovação."}
          </span>
        </p>
      </div>

      {/* Collapsible Structured Fields Accordion */}
      <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] overflow-hidden">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="w-full px-3.5 py-3 flex items-center justify-between gap-2 text-left hover:bg-[#0B1611] transition cursor-pointer"
        >
          <div className="flex items-center gap-2 min-w-0">
            <SlidersHorizontal className="w-4 h-4 text-[#57DCA0] shrink-0" />
            <div>
              <span className="text-xs font-display font-semibold text-[#F3F7F4] block">
                Campos Estruturados do Diagnóstico (12 Critérios)
              </span>
              <span className="text-[11px] text-[#8EA396]">
                {filledStructuredCount}/{trackedFields.length} campos técnicos
                preenchidos (sincroniza automaticamente abaixo)
              </span>
            </div>
          </div>
          {expanded ? (
            <ChevronUp className="w-4 h-4 text-[#8EA396] shrink-0" />
          ) : (
            <ChevronDown className="w-4 h-4 text-[#8EA396] shrink-0" />
          )}
        </button>

        {expanded && (
          <div className="p-3.5 pt-2 border-t border-[#1A2F24] space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-[#8EA396] mb-1">
                  1. Nome da Organização (opcional)
                </label>
                <input
                  type="text"
                  disabled={disabled}
                  value={data.organizationName}
                  onChange={(e) =>
                    updateField("organizationName", e.target.value)
                  }
                  placeholder="Ex: Associação Marisqueiras da Baía"
                  className="w-full rounded-xl bg-[#0B1611] border border-[#1A2F24] px-3 py-2 text-xs text-[#F3F7F4] placeholder:text-[#8EA396]/50 focus:outline-none focus:border-[#20BD80]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#8EA396] mb-1">
                  2. Tipo de Organização
                </label>
                <select
                  disabled={disabled}
                  value={data.organizationType}
                  onChange={(e) =>
                    updateField("organizationType", e.target.value)
                  }
                  className="w-full rounded-xl bg-[#0B1611] border border-[#1A2F24] px-3 py-2 text-xs text-[#F3F7F4] focus:outline-none focus:border-[#20BD80]"
                >
                  <option value="">Selecione o tipo jurídico...</option>
                  <option value="Associação Comunitária / Pescadores Artesanais">
                    Associação Comunitária / Base Local
                  </option>
                  <option value="Cooperativa de Catadores e Economia Circular">
                    Cooperativa (Catadores / Extrativistas / Rurais)
                  </option>
                  <option value="ONG / Associação de Produtores Extrativistas">
                    ONG / Instituto Socioambiental (OSCIP)
                  </option>
                  <option value="Organização Indígena ou Quilombola">
                    Organização Indígena / Quilombola / Tradicional
                  </option>
                  <option value="Coletivo Ambiental ou Grupo de Pesquisa">
                    Coletivo Ambiental / Pesquisa de Conservação
                  </option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-[#8EA396] mb-1">
                  3. Estado (UF) e Município
                </label>
                <input
                  type="text"
                  disabled={disabled}
                  value={data.stateMunicipality}
                  onChange={(e) =>
                    updateField("stateMunicipality", e.target.value)
                  }
                  placeholder="Ex: Salvador — BA"
                  className="w-full rounded-xl bg-[#0B1611] border border-[#1A2F24] px-3 py-2 text-xs text-[#F3F7F4] placeholder:text-[#8EA396]/50 focus:outline-none focus:border-[#20BD80]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#8EA396] mb-1">
                  4. Bioma ou Região de Atuação
                </label>
                <select
                  disabled={disabled}
                  value={data.biomeRegion}
                  onChange={(e) => updateField("biomeRegion", e.target.value)}
                  className="w-full rounded-xl bg-[#0B1611] border border-[#1A2F24] px-3 py-2 text-xs text-[#F3F7F4] focus:outline-none focus:border-[#20BD80]"
                >
                  <option value="">Selecione o bioma principal...</option>
                  <option value="Amazônia Brasileira">Amazônia</option>
                  <option value="Zona Costeira e Marinha / Mata Atlântica">
                    Zona Costeira &amp; Marinha (Manguezais / Recifes)
                  </option>
                  <option value="Mata Atlântica">Mata Atlântica</option>
                  <option value="Cerrado">Cerrado</option>
                  <option value="Caatinga / Semiárido">
                    Caatinga / Semiárido
                  </option>
                  <option value="Pantanal / Áreas Úmidas">Pantanal</option>
                  <option value="Pampa">Pampa</option>
                  <option value="Ecossistema Urbano e Estuarino Costeiro">
                    Urbano / Economia Circular &amp; Resíduos
                  </option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-[#8EA396] mb-1">
                  5. Problema Ambiental Enfrentado
                </label>
                <input
                  type="text"
                  disabled={disabled}
                  value={data.environmentalProblem}
                  onChange={(e) =>
                    updateField("environmentalProblem", e.target.value)
                  }
                  placeholder="Ex: Degradação de 18 ha de manguezais..."
                  className="w-full rounded-xl bg-[#0B1611] border border-[#1A2F24] px-3 py-2 text-xs text-[#F3F7F4] placeholder:text-[#8EA396]/50 focus:outline-none focus:border-[#20BD80]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#8EA396] mb-1">
                  6. Atividades Realizadas
                </label>
                <input
                  type="text"
                  disabled={disabled}
                  value={data.activitiesPerformed}
                  onChange={(e) =>
                    updateField("activitiesPerformed", e.target.value)
                  }
                  placeholder="Ex: Viveiro de mudas, replantio e triagem..."
                  className="w-full rounded-xl bg-[#0B1611] border border-[#1A2F24] px-3 py-2 text-xs text-[#F3F7F4] placeholder:text-[#8EA396]/50 focus:outline-none focus:border-[#20BD80]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-[#8EA396] mb-1">
                  7. Público Beneficiado
                </label>
                <input
                  type="text"
                  disabled={disabled}
                  value={data.targetAudience}
                  onChange={(e) =>
                    updateField("targetAudience", e.target.value)
                  }
                  placeholder="Ex: Marisqueiras, mulheres e jovens rurais"
                  className="w-full rounded-xl bg-[#0B1611] border border-[#1A2F24] px-3 py-2 text-xs text-[#F3F7F4] placeholder:text-[#8EA396]/50 focus:outline-none focus:border-[#20BD80]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#8EA396] mb-1">
                  8. Número de Beneficiários
                </label>
                <input
                  type="text"
                  disabled={disabled}
                  value={data.beneficiariesCount}
                  onChange={(e) =>
                    updateField("beneficiariesCount", e.target.value)
                  }
                  placeholder="Ex: 45 famílias diretamente (~180 pessoas)"
                  className="w-full rounded-xl bg-[#0B1611] border border-[#1A2F24] px-3 py-2 text-xs text-[#F3F7F4] placeholder:text-[#8EA396]/50 focus:outline-none focus:border-[#20BD80]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-[#8EA396] mb-1">
                  9. Objetivos do Projeto
                </label>
                <input
                  type="text"
                  disabled={disabled}
                  value={data.projectObjectives}
                  onChange={(e) =>
                    updateField("projectObjectives", e.target.value)
                  }
                  placeholder="Ex: Restaurar 18 ha e criar viveiro..."
                  className="w-full rounded-xl bg-[#0B1611] border border-[#1A2F24] px-3 py-2 text-xs text-[#F3F7F4] placeholder:text-[#8EA396]/50 focus:outline-none focus:border-[#20BD80]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#8EA396] mb-1">
                  10. Resultados Esperados
                </label>
                <input
                  type="text"
                  disabled={disabled}
                  value={data.expectedOutcomes}
                  onChange={(e) =>
                    updateField("expectedOutcomes", e.target.value)
                  }
                  placeholder="Ex: 25 mil mudas plantadas e +30% renda"
                  className="w-full rounded-xl bg-[#0B1611] border border-[#1A2F24] px-3 py-2 text-xs text-[#F3F7F4] placeholder:text-[#8EA396]/50 focus:outline-none focus:border-[#20BD80]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-[#8EA396] mb-1">
                  11. Orçamento Estimado
                </label>
                <input
                  type="text"
                  disabled={disabled}
                  value={data.estimatedBudget}
                  onChange={(e) =>
                    updateField("estimatedBudget", e.target.value)
                  }
                  placeholder="Ex: US$ 25,000 (~R$ 125.000 para 12 meses)"
                  className="w-full rounded-xl bg-[#0B1611] border border-[#1A2F24] px-3 py-2 text-xs text-[#F3F7F4] placeholder:text-[#8EA396]/50 focus:outline-none focus:border-[#20BD80]"
                />
              </div>

              <div>
                <label className="block text-[11px] text-[#8EA396] mb-1">
                  12. Experiência Anterior com Projetos
                </label>
                <input
                  type="text"
                  disabled={disabled}
                  value={data.priorExperience}
                  onChange={(e) =>
                    updateField("priorExperience", e.target.value)
                  }
                  placeholder="Ex: 5 anos com CNPJ ativo e 2 editais locais"
                  className="w-full rounded-xl bg-[#0B1611] border border-[#1A2F24] px-3 py-2 text-xs text-[#F3F7F4] placeholder:text-[#8EA396]/50 focus:outline-none focus:border-[#20BD80]"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
