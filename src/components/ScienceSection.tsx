import { useState } from 'react';
import { Check, FileCheck2, Search, ShieldCheck } from 'lucide-react';
import type { LabCertificate } from '../types/store';
import { useInViewOnce } from '../utils/motion';
import { ProductVisual } from './ProductVisual';

interface ScienceSectionProps {
  certificates: LabCertificate[];
}

export function ScienceSection({ certificates }: ScienceSectionProps) {
  const [selectedBatch, setSelectedBatch] = useState<string>(certificates[0]?.batchCode ?? '');
  const [lookupInput, setLookupInput] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);
  const { ref: chromRef, inView: chromInView } = useInViewOnce<HTMLDivElement>(0.02);

  const activeCertificate =
    certificates.find((cert) => cert.batchCode === selectedBatch) ?? certificates[0];

  const handleBatchLookup = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = lookupInput.trim().toUpperCase();
    if (!normalized) {
      setLookupError(null);
      return;
    }

    const match = certificates.find(
      (cert) =>
        cert.batchCode.toUpperCase() === normalized ||
        cert.batchCode.toUpperCase().includes(normalized)
    );

    if (match) {
      setSelectedBatch(match.batchCode);
      setLookupError(null);
    } else {
      setLookupError(
        `Lote "${normalized}" no registrado. Prueba KX-2611-CM, KX-2610-WI o KX-2611-PK.`
      );
    }
  };

  return (
    <section
      id="ciencia"
      className="relative overflow-hidden bg-[#161513] py-20 text-[#F5F2EB] sm:py-28"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Header — THE single contrasting dark architectural band */}
        <div className="grid grid-cols-1 gap-6 border-b border-white/[0.1] pb-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium tracking-[0.14em] text-[#E07A52] uppercase">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              05 / Garantía 100% Original RD · ISO/IEC 17025
            </p>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-[-0.035em] text-[#F5F2EB] sm:text-[42px] sm:leading-[1.06]">
              Cero falsificaciones.{' '}
              <span className="kx-serif font-normal text-[#E07A52]">
                Cada lote auditado por Eurofins.
              </span>
            </h2>
          </div>

          <p className="text-sm leading-relaxed text-[#B5B0A6] lg:col-span-5">
            En República Dominicana abundan los suplementos adulterados. Cada envase KINETIX lleva
            código de lote impreso y sello térmico verificable antes de abrir.
          </p>
        </div>

        {/* Left: Macro 200 Mesh Photo + HPLC Trace | Right: Interactive COA Verifier */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left Column */}
          <div className="space-y-6 lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-white/[0.1] bg-[#1F1D1A]">
              <ProductVisual
                src="/images/editorial/macro-powder.jpg"
                alt="Macro de creatina monohidrato KINETIX 200 Mesh en laboratorio"
                label="200 Mesh Macro"
                className="aspect-[16/10] w-full bg-[#1F1D1A]"
              />
              <div className="grid grid-cols-3 divide-x divide-white/[0.08] border-t border-white/[0.08] px-4 py-3.5 font-mono text-[11px]">
                <div>
                  <p className="text-[#8C877E]">PUREZA</p>
                  <p className="mt-0.5 font-semibold text-[#F5F2EB] tabular-nums">99.94%</p>
                </div>
                <div className="pl-3">
                  <p className="text-[#8C877E]">TAMIZADO</p>
                  <p className="mt-0.5 font-semibold text-[#F5F2EB] tabular-nums">74 µm</p>
                </div>
                <div className="pl-3">
                  <p className="text-[#8C877E]">RELLENOS</p>
                  <p className="mt-0.5 font-semibold text-[#E07A52] tabular-nums">0.0 g</p>
                </div>
              </div>
            </div>

            {/* Scroll-triggered HPLC Chromatogram in Copper */}
            <div
              ref={chromRef}
              className={`rounded-2xl border border-white/[0.1] bg-[#1F1D1A] p-5 ${
                chromInView ? 'kx-in-view' : ''
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10.5px] tracking-[0.08em] text-[#A8A298] uppercase">
                <span>HPLC-UV (210 NM) · KX-2611-CM</span>
                <span className="text-[#E07A52] tabular-nums">AUC 99.94%</span>
              </div>

              <svg
                viewBox="0 0 440 124"
                className="mt-3 h-28 w-full overflow-visible"
                role="img"
                aria-label="Cromatograma HPLC mostrando pico único de creatina monohidrato a 3.42 min con 99.94% de pureza"
              >
                <defs>
                  <linearGradient id="hplcCopperFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#E07A52" stopOpacity="0.34" />
                    <stop offset="100%" stopColor="#E07A52" stopOpacity="0" />
                  </linearGradient>
                </defs>

                <line x1="20" y1="22" x2="420" y2="22" stroke="#2D2A26" strokeDasharray="2 4" />
                <line x1="20" y1="62" x2="420" y2="62" stroke="#262420" />
                <line x1="20" y1="102" x2="420" y2="102" stroke="#36322D" />

                <path
                  className="kx-trace-fill"
                  d="M174,102 C188,102 196,98 203,60 C208,30 212,15 216,15 C220,15 224,30 229,60 C236,98 244,102 258,102 Z"
                  fill="url(#hplcCopperFill)"
                />

                <path
                  pathLength={1}
                  className="kx-trace"
                  d="M20,102 L82,102 C88,102 91,100.4 94,100.4 C97,100.4 100,102 106,102 L174,102 C188,102 196,98 203,60 C208,30 212,15 216,15 C220,15 224,30 229,60 C236,98 244,102 258,102 L334,102 C339,102 342,101 345,101 C348,101 351,102 356,102 L420,102"
                  fill="none"
                  stroke="#E07A52"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />

                <g className="kx-trace-label">
                  <circle cx="216" cy="15" r="3.5" fill="#161513" stroke="#E07A52" strokeWidth="2" />
                  <text
                    x="228"
                    y="19"
                    fill="#F5F2EB"
                    fontSize="10"
                    fontFamily="Geist Mono, monospace"
                  >
                    tR 3.42m · Creatina (99.94%)
                  </text>
                </g>

                <text x="20" y="118" fill="#8C877E" fontSize="9" fontFamily="Geist Mono, monospace">
                  0.0 min
                </text>
                <text
                  x="216"
                  y="118"
                  textAnchor="middle"
                  fill="#B5B0A6"
                  fontSize="9"
                  fontFamily="Geist Mono, monospace"
                >
                  3.5 min
                </text>
                <text
                  x="420"
                  y="118"
                  textAnchor="end"
                  fill="#8C877E"
                  fontSize="9"
                  fontFamily="Geist Mono, monospace"
                >
                  7.0 min
                </text>
              </svg>
            </div>
          </div>

          {/* Right Column: Interactive Eurofins COA Verifier */}
          <div className="rounded-2xl border border-white/[0.1] bg-[#1F1D1A] p-6 sm:p-8 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E07A52]/30 bg-[#E07A52]/12 text-[#E07A52]">
                  <FileCheck2 className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-base font-semibold tracking-[-0.015em] text-[#F5F2EB]">
                    Verificador de Lote (COA Público)
                  </h3>
                  <p className="font-mono text-[10.5px] text-[#A8A298]">
                    Consulta el ensayo de laboratorio impreso en la base de tu envase
                  </p>
                </div>
              </div>

              {activeCertificate && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E07A52]/35 bg-[#E07A52]/12 px-3 py-1 font-mono text-[11px] font-medium text-[#E07A52]">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  <span>{activeCertificate.status}</span>
                </span>
              )}
            </div>

            {/* Batch Selector Pills */}
            <div className="mt-5 flex flex-wrap gap-1.5">
              {certificates.map((cert) => {
                const isActive = cert.batchCode === activeCertificate?.batchCode;
                return (
                  <button
                    key={cert.batchCode}
                    type="button"
                    onClick={() => {
                      setSelectedBatch(cert.batchCode);
                      setLookupError(null);
                    }}
                    className={`h-8 rounded-full border px-3.5 font-mono text-xs tabular-nums whitespace-nowrap transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.96] ${
                      isActive
                        ? 'border-[#E07A52] bg-[#E07A52] font-semibold text-[#161513]'
                        : 'border-white/[0.12] bg-[#161513] text-[#B5B0A6] hover:border-white/[0.28] hover:text-[#F5F2EB]'
                    }`}
                  >
                    {cert.batchCode}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleBatchLookup} className="mt-3.5 flex gap-2">
              <label htmlFor="batch-lookup" className="sr-only">
                Buscar código de lote
              </label>
              <input
                id="batch-lookup"
                type="text"
                value={lookupInput}
                onChange={(event) => setLookupInput(event.target.value)}
                placeholder="Ingresar código de lote (ej. KX-2611-CM)"
                className="h-10 flex-1 rounded-full border border-white/[0.12] bg-[#161513] px-4 font-mono text-xs text-[#F5F2EB] placeholder:text-[#8C877E] focus:border-[#E07A52] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/[0.16] bg-[#2A2723] px-4 text-xs font-medium text-[#F5F2EB] whitespace-nowrap transition-[border-color,color,transform] duration-150 hover:border-[#E07A52] hover:text-[#E07A52] active:scale-[0.97]"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Verificar</span>
              </button>
            </form>

            {lookupError && (
              <p className="mt-2.5 font-mono text-xs text-amber-300" role="alert">
                {lookupError}
              </p>
            )}

            {activeCertificate && (
              <div
                key={activeCertificate.batchCode}
                className="kx-fade-in mt-6 rounded-xl border border-white/[0.08] bg-[#161513] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2 border-b border-white/[0.08] pb-4">
                  <div>
                    <p className="text-sm font-semibold text-[#F5F2EB]">
                      {activeCertificate.productName}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#A8A298]">
                      {activeCertificate.labName}
                    </p>
                  </div>
                  <div className="text-right font-mono text-[11px] tabular-nums text-[#A8A298]">
                    <p>FAB: {activeCertificate.manufacturedDate}</p>
                    <p>EXP: {activeCertificate.expirationDate}</p>
                  </div>
                </div>

                <dl className="mt-3 grid grid-cols-1 gap-x-6 divide-y divide-white/[0.06] text-xs sm:grid-cols-2 sm:divide-y-0">
                  <div className="flex items-baseline justify-between gap-3 py-2.5 sm:border-b sm:border-white/[0.06]">
                    <dt className="text-[#A8A298]">Ensayo cuantitativo</dt>
                    <dd className="text-right font-mono font-semibold tabular-nums text-[#E07A52]">
                      {activeCertificate.purityPercent}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2.5 sm:border-b sm:border-white/[0.06]">
                    <dt className="text-[#A8A298]">Granulometría</dt>
                    <dd className="text-right font-mono tabular-nums text-[#F5F2EB]">
                      {activeCertificate.meshGrade}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2.5 sm:border-b sm:border-white/[0.06]">
                    <dt className="text-[#A8A298]">Plomo (Pb)</dt>
                    <dd className="text-right font-mono tabular-nums text-[#F5F2EB]">
                      {activeCertificate.heavyMetals.lead}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2.5 sm:border-b sm:border-white/[0.06]">
                    <dt className="text-[#A8A298]">Arsénico (As)</dt>
                    <dd className="text-right font-mono tabular-nums text-[#F5F2EB]">
                      {activeCertificate.heavyMetals.arsenic}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2.5 sm:border-b sm:border-white/[0.06]">
                    <dt className="text-[#A8A298]">Mercurio (Hg)</dt>
                    <dd className="text-right font-mono tabular-nums text-[#F5F2EB]">
                      {activeCertificate.heavyMetals.mercury}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2.5 sm:border-b sm:border-white/[0.06]">
                    <dt className="text-[#A8A298]">Cadmio (Cd)</dt>
                    <dd className="text-right font-mono tabular-nums text-[#F5F2EB]">
                      {activeCertificate.heavyMetals.cadmium}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2.5">
                    <dt className="text-[#A8A298]">Aerobios totales</dt>
                    <dd className="text-right font-mono tabular-nums text-[#F5F2EB]">
                      {activeCertificate.microbiology.totalPlateCount}
                    </dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3 py-2.5">
                    <dt className="text-[#A8A298]">Patógenos / E. coli</dt>
                    <dd className="text-right font-mono tabular-nums text-[#E07A52]">
                      {activeCertificate.microbiology.ecoli}
                    </dd>
                  </div>
                </dl>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
