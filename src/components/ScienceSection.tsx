import { useState } from 'react';
import { Check, FileCheck2, Search } from 'lucide-react';
import type { LabCertificate } from '../types/store';

interface ScienceSectionProps {
  certificates: LabCertificate[];
}

interface ComparisonRow {
  metric: string;
  kinetix: string;
  generic: string;
}

const COMPARISON_ROWS: ComparisonRow[] = [
  {
    metric: 'Pureza de creatina activa (HPLC)',
    kinetix: '99.94% certificada por lote',
    generic: '82% – 94% sin auditoría pública',
  },
  {
    metric: 'Granulometría (tamizado)',
    kinetix: '200 Mesh (74 micras · disolución rápida)',
    generic: '80 Mesh (cristal grueso · sedimentación)',
  },
  {
    metric: 'Rellenos, dextrosa y saborizantes',
    kinetix: '0 g · Ingrediente único declarado',
    generic: 'Maltodextrina, colorantes y antiaglomerantes',
  },
  {
    metric: 'Análisis de metales pesados (Pb, As, Hg)',
    kinetix: 'Publicado por lote (ISO/IEC 17025)',
    generic: 'No disponible para el consumidor',
  },
  {
    metric: 'Confort gastrointestinal',
    kinetix: 'Alta tolerancia · Cero pesadez',
    generic: 'Frecuente distensión por impurezas',
  },
];

export function ScienceSection({ certificates }: ScienceSectionProps) {
  const [selectedBatch, setSelectedBatch] = useState<string>(
    certificates[0]?.batchCode ?? ''
  );
  const [lookupInput, setLookupInput] = useState('');
  const [lookupError, setLookupError] = useState<string | null>(null);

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
        `No encontramos el lote "${normalized}". Prueba con KX-2611-CM, KX-2610-WI o KX-2611-PK.`
      );
    }
  };

  return (
    <section id="ciencia" className="bg-[#111214] py-16 text-[#F6F6F3] sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Header & Key Scientific Pillars */}
        <div className="grid grid-cols-1 gap-8 border-b border-[#272A31] pb-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="font-mono text-xs font-medium tracking-wide text-[#2DD4BF]">
              Ciencia y Transparencia Analítica
            </p>
            <h2 className="mt-2.5 text-2xl font-bold tracking-[-0.02em] text-[#F6F6F3] sm:text-3xl lg:text-4xl">
              Pureza verificada por cromatografía HPLC en cada lote
            </h2>
            <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-[#A3A8B2] sm:text-base">
              No dependemos de etiquetas llamativas ni mezclas propietarias. Cada producción de
              Kinetix Labs pasa por laboratorio acreditado ISO/IEC 17025 antes de ser envasada y
              liberada en República Dominicana.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4 lg:col-span-5">
            <div className="rounded-md border border-[#272A31] bg-[#181A1F] p-4">
              <p className="font-mono text-xl font-semibold tabular-nums text-[#2DD4BF]">
                200 Mesh
              </p>
              <p className="mt-1 text-xs text-[#A3A8B2]">Micronización fina</p>
            </div>
            <div className="rounded-md border border-[#272A31] bg-[#181A1F] p-4">
              <p className="font-mono text-xl font-semibold tabular-nums text-[#2DD4BF]">
                99.94%
              </p>
              <p className="mt-1 text-xs text-[#A3A8B2]">Pureza HPLC</p>
            </div>
            <div className="rounded-md border border-[#272A31] bg-[#181A1F] p-4">
              <p className="font-mono text-xl font-semibold tabular-nums text-[#2DD4BF]">
                100%
              </p>
              <p className="mt-1 text-xs text-[#A3A8B2]">Lotes trazables</p>
            </div>
          </div>
        </div>

        {/* Comparison Table + Interactive COA Viewer */}
        <div className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Comparison Table */}
          <div className="rounded-lg border border-[#272A31] bg-[#181A1F] p-6 sm:p-8 lg:col-span-6">
            <h3 className="text-lg font-semibold text-[#F6F6F3]">
              Kinetix Monohidrato Puro vs. Mezclas con Relleno
            </h3>
            <p className="mt-1.5 text-xs text-[#A3A8B2]">
              Comparativa técnica frente a suplementos genéricos de venta masiva.
            </p>

            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[440px] border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#272A31] text-xs text-[#A3A8B2]">
                    <th scope="col" className="pb-3 pr-4 font-medium">
                      Parámetro
                    </th>
                    <th scope="col" className="pb-3 pr-4 font-semibold text-[#2DD4BF]">
                      Kinetix Labs
                    </th>
                    <th scope="col" className="pb-3 font-medium">
                      Mezcla Comercial
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#272A31]">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.metric}>
                      <td className="py-3.5 pr-4 font-medium text-[#F6F6F3]">{row.metric}</td>
                      <td className="py-3.5 pr-4 font-mono text-xs tabular-nums text-[#2DD4BF]">
                        {row.kinetix}
                      </td>
                      <td className="py-3.5 text-xs text-[#A3A8B2]">{row.generic}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Interactive Batch Certificate (COA) Viewer */}
          <div className="rounded-lg border border-[#272A31] bg-[#181A1F] p-6 sm:p-8 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-[#2DD4BF]" aria-hidden="true" />
                <h3 className="text-lg font-semibold text-[#F6F6F3]">
                  Visor de Certificado de Lote (COA)
                </h3>
              </div>
              {activeCertificate && (
                <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[#2DD4BF]">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{activeCertificate.status}</span>
                </span>
              )}
            </div>

            {/* Batch Selector Tabs + Search Input */}
            <div className="mt-5 flex flex-wrap gap-2">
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
                    className={`h-9 rounded border px-3 font-mono text-xs tabular-nums whitespace-nowrap transition-colors duration-150 ${
                      isActive
                        ? 'border-[#2DD4BF] bg-[#2DD4BF]/12 font-semibold text-[#2DD4BF]'
                        : 'border-[#272A31] bg-[#111214] text-[#A3A8B2] hover:border-[#3E434E] hover:text-[#F6F6F3]'
                    }`}
                  >
                    {cert.batchCode}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleBatchLookup} className="mt-3 flex gap-2">
              <label htmlFor="batch-lookup" className="sr-only">
                Buscar código de lote
              </label>
              <input
                id="batch-lookup"
                type="text"
                value={lookupInput}
                onChange={(event) => setLookupInput(event.target.value)}
                placeholder="Buscar código de lote (ej. KX-2611-CM)"
                className="h-10 flex-1 rounded-md border border-[#272A31] bg-[#111214] px-3 font-mono text-xs text-[#F6F6F3] placeholder:text-[#7A7F8A] focus:border-[#2DD4BF] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#272A31] bg-[#111214] px-3.5 text-xs font-medium text-[#F6F6F3] whitespace-nowrap transition-colors hover:border-[#2DD4BF] hover:text-[#2DD4BF]"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Verificar</span>
              </button>
            </form>

            {lookupError && (
              <p className="mt-2 text-xs text-amber-300" role="alert">
                {lookupError}
              </p>
            )}

            {/* Certificate Technical Readout */}
            {activeCertificate && (
              <div className="mt-6 border-t border-[#272A31] pt-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-[#F6F6F3]">
                      {activeCertificate.productName}
                    </p>
                    <p className="mt-0.5 text-xs text-[#A3A8B2]">
                      {activeCertificate.labName}
                    </p>
                  </div>
                  <p className="font-mono text-xs tabular-nums text-[#A3A8B2]">
                    Fab: {activeCertificate.manufacturedDate} · Venc:{' '}
                    {activeCertificate.expirationDate}
                  </p>
                </div>

                <dl className="mt-5 grid grid-cols-1 gap-x-6 divide-y divide-[#272A31] border-y border-[#272A31] text-xs sm:grid-cols-2 sm:divide-y-0">
                  <div className="flex items-center justify-between py-2.5 sm:border-b sm:border-[#272A31]">
                    <dt className="text-[#A3A8B2]">Ensayo de pureza</dt>
                    <dd className="font-mono font-semibold tabular-nums text-[#2DD4BF]">
                      {activeCertificate.purityPercent}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5 sm:border-b sm:border-[#272A31]">
                    <dt className="text-[#A3A8B2]">Malla / Disolución</dt>
                    <dd className="font-mono tabular-nums text-[#F6F6F3]">
                      {activeCertificate.meshGrade}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5 sm:border-b sm:border-[#272A31]">
                    <dt className="text-[#A3A8B2]">Plomo (Pb)</dt>
                    <dd className="font-mono tabular-nums text-[#F6F6F3]">
                      {activeCertificate.heavyMetals.lead}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5 sm:border-b sm:border-[#272A31]">
                    <dt className="text-[#A3A8B2]">Arsénico (As)</dt>
                    <dd className="font-mono tabular-nums text-[#F6F6F3]">
                      {activeCertificate.heavyMetals.arsenic}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5 sm:border-b sm:border-[#272A31]">
                    <dt className="text-[#A3A8B2]">Mercurio (Hg)</dt>
                    <dd className="font-mono tabular-nums text-[#F6F6F3]">
                      {activeCertificate.heavyMetals.mercury}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5 sm:border-b sm:border-[#272A31]">
                    <dt className="text-[#A3A8B2]">Cadmio (Cd)</dt>
                    <dd className="font-mono tabular-nums text-[#F6F6F3]">
                      {activeCertificate.heavyMetals.cadmium}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[#A3A8B2]">Recuento aeróbico</dt>
                    <dd className="font-mono tabular-nums text-[#F6F6F3]">
                      {activeCertificate.microbiology.totalPlateCount}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between py-2.5">
                    <dt className="text-[#A3A8B2]">E. coli / Patógenos</dt>
                    <dd className="font-mono tabular-nums text-[#2DD4BF]">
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
