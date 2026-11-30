import Link from "next/link";
import { ArrowLeft, Compass, Radar } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full bg-[#050B08] text-[#F3F7F4] flex flex-col justify-between px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <header className="max-w-7xl w-full mx-auto flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2.5 group">
          <BrandMark className="w-9 h-9" />
          <span className="font-display font-bold text-base sm:text-lg tracking-tight text-[#F3F7F4]">
            GrantBridge <span className="text-[#57DCA0]">AI</span>
          </span>
        </Link>
        <span className="font-mono text-[11px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#0B1611] border border-[#1A2F24] text-[#57DCA0]">
          Erro 404
        </span>
      </header>

      {/* Main 404 Card */}
      <main className="max-w-xl w-full mx-auto my-12">
        <div className="rounded-3xl bg-[#0B1611] border border-[#1A2F24] p-6 sm:p-10 text-center space-y-6 shadow-[0_24px_64px_-24px_rgba(0,0,0,0.85)]">
          <div className="w-16 h-16 rounded-2xl bg-[#050B08] border border-[#1A2F24] flex items-center justify-center mx-auto text-[#20BD80] shadow-[0_0_24px_-6px_rgba(32,189,128,0.45)]">
            <Radar className="w-8 h-8" />
          </div>

          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#57DCA0] bg-[#050B08] border border-[#1A2F24] px-3 py-1 rounded-full">
              <Compass className="w-3.5 h-3.5 text-[#20BD80]" />
              <span>Coordenada Fora de Rota • 404</span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F3F7F4] tracking-tight">
              Página não encontrada no Radar Climático
            </h1>

            <p className="text-sm text-[#8EA396] leading-relaxed max-w-md mx-auto">
              O endereço que você tentou acessar não existe ou foi movido. Volte
              ao painel principal para consultar os editais climáticos
              internacionais e gerar propostas técnicas em inglês.
            </p>
          </div>

          <div className="pt-2">
            <Link
              href="/"
              className="min-h-[46px] inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-[#20BD80] hover:bg-[#29D18F] text-[#050B08] font-display font-bold text-sm transition shadow-[0_12px_28px_-10px_rgba(32,189,128,0.65)]"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Voltar ao Radar Climático</span>
            </Link>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="max-w-7xl w-full mx-auto text-center text-xs text-[#8EA396]">
        GrantBridge AI • Financiamento Climático Global para Iniciativas
        Ambientais Brasileiras
      </footer>
    </div>
  );
}
