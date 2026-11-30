"use client";

import React, { useEffect } from "react";
import { CheckCircle2, Lock, ShieldCheck, Trash2, X } from "lucide-react";

interface PrivacyPolicyModalProps {
  open: boolean;
  onClose: () => void;
}

export function PrivacyPolicyModal({ open, onClose }: PrivacyPolicyModalProps) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-policy-modal-title"
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#050B08]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl rounded-3xl bg-[#0B1611] border border-[#20BD80]/45 shadow-[0_24px_80px_-20px_rgba(0,0,0,0.9)] p-5 sm:p-7 max-h-[90vh] flex flex-col justify-between gap-5 overflow-hidden"
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#1A2F24]">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#57DCA0] bg-[#050B08] border border-[#1A2F24] px-2.5 py-0.5 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5 text-[#20BD80]" />
              Conformidade LGPD (Lei nº 13.709/2018)
            </span>
            <h2
              id="privacy-policy-modal-title"
              className="font-display text-lg sm:text-xl font-bold text-[#F3F7F4]"
            >
              Política de Privacidade, Segurança e Transparência de Dados
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar política de privacidade"
            className="w-9 h-9 rounded-xl bg-[#050B08] border border-[#1A2F24] hover:border-[#20BD80]/50 text-[#8EA396] hover:text-[#F3F7F4] inline-flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="gb-scroll overflow-y-auto space-y-4 text-xs sm:text-sm text-[#8EA396] pr-1 leading-relaxed">
          <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-4 space-y-1.5">
            <h3 className="font-display font-semibold text-sm text-[#F3F7F4] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#57DCA0] shrink-0" />
              <span>1. Finalidade e Minimização de Dados</span>
            </h3>
            <p>
              O GrantBridge AI coleta exclusivamente as informações técnicas da
              organização socioambiental necessárias para avaliar a
              compatibilidade com editais climáticos internacionais e redigir a
              minuta da <em>Project Concept Note</em>.
            </p>
          </div>

          <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-4 space-y-1.5">
            <h3 className="font-display font-semibold text-sm text-[#F3F7F4] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#57DCA0] shrink-0" />
              <span>2. Consentimento Explícito e Mascaramento de Telefone</span>
            </h3>
            <p>
              O número de telefone/WhatsApp é <strong>100% opcional</strong> e
              só é processado mediante marcação do checkbox de consentimento
              explícito. Nas respostas públicas da API (
              <code className="text-[#57DCA0]">GET /api/proposals</code>), o
              telefone é mascarado automaticamente no servidor (ex:{" "}
              <code className="text-[#E7BD71]">5571*****34</code>) para impedir
              exposição de dados pessoais (PII).
            </p>
          </div>

          <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-4 space-y-1.5">
            <h3 className="font-display font-semibold text-sm text-[#F3F7F4] flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-[#57DCA0] shrink-0" />
              <span>3. Direito de Exclusão Imediata pelo Titular</span>
            </h3>
            <p>
              Qualquer proposta gerada e seus respectivos metadados podem ser
              editados ou excluídos permanentemente do banco de dados a qualquer
              momento utilizando o botão <strong>Excluir</strong> na seção{" "}
              <em>Histórico de Propostas Geradas</em> (
              <code className="text-[#57DCA0]">
                DELETE /api/proposals/&#123;id&#125;
              </code>
              ).
            </p>
          </div>

          <div className="rounded-2xl bg-[#050B08] border border-[#1A2F24] p-4 space-y-1.5">
            <h3 className="font-display font-semibold text-sm text-[#F3F7F4]">
              4. Transparência de Inteligência Artificial e Fontes Oficiais
            </h3>
            <p>
              As análises de compatibilidade e minutas de propostas são
              instrumentos de apoio técnico gerados pela inteligência artificial
              do GrantBridge AI. Informações não fornecidas pela organização são
              marcadas com{" "}
              <code className="text-[#E7BD71]">
                [A CONFIRMAR PELA ORGANIZAÇÃO]
              </code>{" "}
              e devem ser revisadas pelo representante legal antes da submissão
              ao portal oficial do fundo financiador.
            </p>
          </div>
        </div>

        <div className="flex justify-end pt-3 border-t border-[#1A2F24]">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 py-2 rounded-xl bg-[#20BD80] hover:bg-[#29D18F] text-[#050B08] font-display font-bold text-xs transition cursor-pointer"
          >
            Entendi e Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
