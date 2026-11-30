"use client";

import React from "react";
import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  Compass,
  FileWarning,
  ShieldAlert,
} from "lucide-react";
import type { AlternativeGrant, ScoreBreakdownItem } from "@/lib/schemas";

interface ExplainableMatchPanelProps {
  totalScore: number;
  scoreBreakdown: ScoreBreakdownItem[];
  metRequirements: string[];
  unmetRequirements: string[];
  missingInformation: string[];
  ineligibilityRisks: string[];
  alternativeGrants: AlternativeGrant[];
  onSelectAlternativeGrant?: (grantId: number) => void;
}

export function ExplainableMatchPanel({
  totalScore,
  scoreBreakdown,
  metRequirements,
  unmetRequirements,
  missingInformation,
  ineligibilityRisks,
  alternativeGrants,
  onSelectAlternativeGrant,
}: ExplainableMatchPanelProps) {
  return (
    <div className="space-y-4 my-4">
      {/* 5-Criterion Verifiable Score Breakdown */}
      {scoreBreakdown.length > 0 && (
        <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#57DCA0] shrink-0" />
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#57DCA0]">
                Cálculo Auditável de Compatibilidade ({totalScore}/100 pontos)
              </span>
            </div>
            <span className="font-mono text-[10px] text-[#8EA396]">
              Soma verificável de 5 critérios técnicos
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {scoreBreakdown.map((item) => {
              const pct = Math.min(
                100,
                Math.max(0, Math.round((item.score / item.max_score) * 100)),
              );
              return (
                <div
                  key={item.criterion}
                  className="rounded-xl bg-[#0B1611] border border-[#1A2F24] p-3 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-display font-semibold text-[#F3F7F4]">
                      {item.label}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-[#57DCA0] shrink-0">
                      {item.score}/{item.max_score} pts
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-[#050B08] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#20BD80]"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-[#8EA396] leading-snug">
                    {item.justification}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Met Requirements & Unmet / Pending Requirements */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-4 space-y-2">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#57DCA0]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#20BD80] shrink-0" />
            <span>Requisitos do Edital Atendidos</span>
          </div>
          <ul className="space-y-1.5 text-xs text-[#F3F7F4]/90">
            {(metRequirements.length > 0
              ? metRequirements
              : [
                  "Atuação socioambiental no Brasil compatível com o foco geográfico do fundo.",
                ]
            ).map((req, idx) => (
              <li key={idx} className="flex items-start gap-2 leading-snug">
                <span className="text-[#20BD80] font-bold">•</span>
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-4 space-y-2">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#E7BD71]">
            <AlertTriangle className="w-3.5 h-3.5 text-[#E7BD71] shrink-0" />
            <span>Requisitos Pendentes ou a Confirmar</span>
          </div>
          <ul className="space-y-1.5 text-xs text-[#8EA396]">
            {(unmetRequirements.length > 0
              ? unmetRequirements
              : [
                  "Confirmar enquadramento jurídico e janela de submissão no portal oficial.",
                ]
            ).map((req, idx) => (
              <li key={idx} className="flex items-start gap-2 leading-snug">
                <span className="text-[#E7BD71] font-bold">•</span>
                <span>{req}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Missing Information & Ineligibility Risks */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-4 space-y-2">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#57DCA0]">
            <FileWarning className="w-3.5 h-3.5 text-[#57DCA0] shrink-0" />
            <span>Documentos e Dados Faltantes para Submissão</span>
          </div>
          <ul className="space-y-1.5 text-xs text-[#8EA396]">
            {(missingInformation.length > 0
              ? missingInformation
              : [
                  "CNPJ ativo, estatuto social e planilha orçamentária detalhada em moeda estrangeira.",
                ]
            ).map((info, idx) => (
              <li key={idx} className="flex items-start gap-2 leading-snug">
                <span className="text-[#57DCA0] font-bold">•</span>
                <span>{info}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl bg-[#050B08] border border-red-500/25 p-4 space-y-2">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-red-300">
            <ShieldAlert className="w-3.5 h-3.5 text-red-400 shrink-0" />
            <span>Riscos de Inelegibilidade e Atenção</span>
          </div>
          <ul className="space-y-1.5 text-xs text-[#8EA396]">
            {(ineligibilityRisks.length > 0
              ? ineligibilityRisks
              : [
                  "Verifique no portal oficial se a chamada exige carta-consulta prévia (LOI) ou consórcio.",
                ]
            ).map((risk, idx) => (
              <li key={idx} className="flex items-start gap-2 leading-snug">
                <span className="text-red-400 font-bold">•</span>
                <span>{risk}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Alternative Grants Recommendations */}
      {alternativeGrants.length > 0 && (
        <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-4 space-y-2.5">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#57DCA0]">
            <Compass className="w-3.5 h-3.5 text-[#20BD80] shrink-0" />
            <span>Oportunidades Alternativas Recomendadas no Radar</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {alternativeGrants.map((alt) => (
              <div
                key={alt.grant_id}
                className="rounded-xl bg-[#0B1611] border border-[#1A2F24] p-3 flex flex-col justify-between gap-2"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-semibold text-[#57DCA0] truncate">
                      {alt.organization}
                    </span>
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded-full bg-[#20BD80]/15 text-[#57DCA0] border border-[#20BD80]/30 shrink-0">
                      ~{alt.estimated_score}% Aderência
                    </span>
                  </div>
                  <div className="font-display text-xs font-bold text-[#F3F7F4] line-clamp-1">
                    {alt.title}
                  </div>
                  <p className="text-[11px] text-[#8EA396] leading-snug">
                    {alt.reason_pt}
                  </p>
                </div>
                {onSelectAlternativeGrant && (
                  <button
                    type="button"
                    onClick={() => onSelectAlternativeGrant(alt.grant_id)}
                    className="self-start text-[11px] font-mono text-[#57DCA0] hover:underline cursor-pointer"
                  >
                    Ver detalhes deste edital →
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
