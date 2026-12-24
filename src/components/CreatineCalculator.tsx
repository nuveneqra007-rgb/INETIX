import { useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { Product, ProductVariant } from '../types/store';
import { formatDecimal, formatDop } from '../utils/format';

interface CreatineCalculatorProps {
  creatineProduct: Product;
  onAddRecommended: (product: Product, variant: ProductVariant, flavor: string) => void;
}

type WeightUnit = 'lb' | 'kg';
type GoalType = 'strength' | 'endurance' | 'cognitive';

const GOAL_OPTIONS: {
  id: GoalType;
  label: string;
  factor: number;
  summary: string;
}[] = [
  {
    id: 'strength',
    label: 'Fuerza e Hipertrofia',
    factor: 0.08,
    summary: 'Máxima resíntesis de ATP en series de alta intensidad y potencia muscular.',
  },
  {
    id: 'endurance',
    label: 'Rendimiento Mixto',
    factor: 0.072,
    summary: 'Soporte anaeróbico para CrossFit, deportes de equipo y sesiones exigentes.',
  },
  {
    id: 'cognitive',
    label: 'Salud y Enfoque Cognitivo',
    factor: 0.065,
    summary: 'Bioenergética neuronal sostenida y preservación de masa magra diaria.',
  },
];

export function CreatineCalculator({
  creatineProduct,
  onAddRecommended,
}: CreatineCalculatorProps) {
  const [unit, setUnit] = useState<WeightUnit>('lb');
  const [weightKg, setWeightKg] = useState<number>(77);
  const [trainingDays, setTrainingDays] = useState<number>(4);
  const [goal, setGoal] = useState<GoalType>('strength');
  const [addedFeedback, setAddedFeedback] = useState(false);

  const displayedWeight = unit === 'lb' ? Math.round(weightKg * 2.20462) : Math.round(weightKg);

  const handleSliderChange = (rawValue: number) => {
    if (unit === 'lb') {
      setWeightKg(rawValue / 2.20462);
    } else {
      setWeightKg(rawValue);
    }
  };

  const telemetry = useMemo(() => {
    const activeGoal = GOAL_OPTIONS.find((item) => item.id === goal) ?? GOAL_OPTIONS[0]!;
    const frequencyBonus = trainingDays >= 6 ? 0.5 : trainingDays >= 4 ? 0.2 : 0;
    const rawDailyGrams = weightKg * activeGoal.factor + frequencyBonus;
    const dailyGrams = Math.min(10, Math.max(3, Math.round(rawDailyGrams * 10) / 10));
    const saturationDays = dailyGrams >= 5 ? 21 : 28;
    const daysFor300 = Math.floor(300 / dailyGrams);
    const daysFor500 = Math.floor(500 / dailyGrams);
    const daysFor1000 = Math.floor(1000 / dailyGrams);

    const recommendedSize =
      dailyGrams <= 4.0 ? '300g' : dailyGrams <= 6.8 ? '500g' : '1kg';
    const recommendedVariant =
      creatineProduct.variants.find((v) => v.sizeLabel === recommendedSize) ??
      creatineProduct.variants[1] ??
      creatineProduct.variants[0]!;

    const monthlyCostDop = (recommendedVariant.priceDop / (recommendedVariant.grams / dailyGrams)) * 30;

    return {
      dailyGrams,
      scoops: dailyGrams / 5,
      saturationDays,
      daysFor300,
      daysFor500,
      daysFor1000,
      recommendedVariant,
      monthlyCostDop,
      goalSummary: activeGoal.summary,
    };
  }, [weightKg, trainingDays, goal, creatineProduct]);

  const handleAddIdeal = () => {
    onAddRecommended(
      creatineProduct,
      telemetry.recommendedVariant,
      creatineProduct.flavors[0] ?? 'Sin Sabor'
    );
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <section id="calculadora" className="bg-[#111214] py-16 text-[#F6F6F3] sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-medium tracking-wide text-[#2DD4BF]">
            Protocolo de Dosificación Clínica
          </p>
          <h2 className="mt-2.5 text-2xl font-bold tracking-[-0.02em] text-[#F6F6F3] sm:text-3xl lg:text-4xl">
            Calcula tu dosis exacta de creatina diaria
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-[#A3A8B2] sm:text-base">
            La recomendación genérica de 5 g no aplica por igual a todos los cuerpos. Ajusta tu peso,
            volumen semanal y objetivo para calcular tu dosis de mantenimiento y la duración real de
            cada envase.
          </p>
        </div>

        {/* Telemetry Split */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Controls Panel */}
          <div className="rounded-lg border border-[#272A31] bg-[#181A1F] p-6 sm:p-8 lg:col-span-6">
            {/* Weight Slider + Unit Switch */}
            <div>
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="weight-slider" className="text-sm font-semibold text-[#F6F6F3]">
                  Peso corporal actual
                </label>

                <div
                  role="group"
                  aria-label="Unidad de peso"
                  className="inline-flex rounded border border-[#272A31] bg-[#111214] p-0.5"
                >
                  {(['lb', 'kg'] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setUnit(option)}
                      className={`h-7 rounded px-2.5 font-mono text-xs font-medium transition-colors ${
                        unit === option
                          ? 'bg-[#272A31] text-[#2DD4BF]'
                          : 'text-[#A3A8B2] hover:text-[#F6F6F3]'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-baseline justify-between">
                <span className="font-mono text-3xl font-semibold tabular-nums text-[#F6F6F3]">
                  {displayedWeight}{' '}
                  <span className="text-base font-normal text-[#A3A8B2]">{unit}</span>
                </span>
                <span className="font-mono text-xs tabular-nums text-[#A3A8B2]">
                  {unit === 'lb'
                    ? `${Math.round(weightKg)} kg`
                    : `${Math.round(weightKg * 2.20462)} lb`}
                </span>
              </div>

              <div className="mt-4">
                <input
                  id="weight-slider"
                  type="range"
                  min={unit === 'lb' ? 100 : 45}
                  max={unit === 'lb' ? 290 : 132}
                  step={1}
                  value={displayedWeight}
                  onChange={(event) => handleSliderChange(Number(event.target.value))}
                  className="kinetix-slider"
                />
                <div className="mt-2 flex justify-between font-mono text-[11px] tabular-nums text-[#A3A8B2]">
                  <span>{unit === 'lb' ? '100 lb' : '45 kg'}</span>
                  <span>{unit === 'lb' ? '195 lb' : '88 kg'}</span>
                  <span>{unit === 'lb' ? '290 lb' : '132 kg'}</span>
                </div>
              </div>
            </div>

            {/* Training Frequency */}
            <div className="mt-8 border-t border-[#272A31] pt-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#F6F6F3]">
                  Días de entrenamiento por semana
                </span>
                <span className="font-mono text-xs tabular-nums text-[#2DD4BF]">
                  {trainingDays} días / sem
                </span>
              </div>
              <div className="mt-3 grid grid-cols-6 gap-2">
                {[2, 3, 4, 5, 6, 7].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setTrainingDays(days)}
                    className={`h-10 rounded border font-mono text-sm font-medium tabular-nums transition-colors duration-150 ${
                      trainingDays === days
                        ? 'border-[#2DD4BF] bg-[#2DD4BF]/12 text-[#2DD4BF]'
                        : 'border-[#272A31] bg-[#111214] text-[#A3A8B2] hover:border-[#3E434E] hover:text-[#F6F6F3]'
                    }`}
                  >
                    {days}
                  </button>
                ))}
              </div>
            </div>

            {/* Goal Selector */}
            <div className="mt-8 border-t border-[#272A31] pt-6">
              <span className="block text-sm font-semibold text-[#F6F6F3]">
                Objetivo principal
              </span>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {GOAL_OPTIONS.map((item) => {
                  const selected = goal === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setGoal(item.id)}
                      className={`rounded-md border px-3.5 py-3 text-left text-xs font-medium transition-colors duration-150 ${
                        selected
                          ? 'border-[#2DD4BF] bg-[#2DD4BF]/10 text-[#F6F6F3]'
                          : 'border-[#272A31] bg-[#111214] text-[#A3A8B2] hover:border-[#3E434E] hover:text-[#F6F6F3]'
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#A3A8B2]">
                {telemetry.goalSummary}
              </p>
            </div>
          </div>

          {/* Readout Panel */}
          <div className="flex flex-col justify-between rounded-lg border border-[#272A31] bg-[#181A1F] p-6 sm:p-8 lg:col-span-6">
            <div>
              <div className="flex items-start justify-between gap-4 border-b border-[#272A31] pb-6">
                <div>
                  <p className="text-xs font-medium text-[#A3A8B2]">
                    Dosis diaria de mantenimiento
                  </p>
                  <p className="mt-2 font-mono text-4xl font-semibold tabular-nums text-[#2DD4BF] sm:text-5xl">
                    {formatDecimal(telemetry.dailyGrams)} g
                  </p>
                  <p className="mt-1.5 font-mono text-xs tabular-nums text-[#A3A8B2]">
                    Equivale a {formatDecimal(telemetry.scoops, 2)} scoop raso al día (incluso en
                    días de descanso)
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xs text-[#A3A8B2]">Saturación total</p>
                  <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#F6F6F3]">
                    {telemetry.saturationDays} días
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#A3A8B2]">Sin fase de carga</p>
                </div>
              </div>

              {/* Exact Canister Duration Telemetry */}
              <div className="mt-6">
                <p className="text-xs font-medium text-[#A3A8B2]">
                  Duración exacta según tamaño de envase
                </p>
                <div className="mt-3 grid grid-cols-3 gap-3">
                  {[
                    { size: '300g', days: telemetry.daysFor300 },
                    { size: '500g', days: telemetry.daysFor500 },
                    { size: '1kg', days: telemetry.daysFor1000 },
                  ].map((item) => {
                    const isIdeal = telemetry.recommendedVariant.sizeLabel === item.size;
                    return (
                      <div
                        key={item.size}
                        className={`rounded-md border p-3.5 ${
                          isIdeal
                            ? 'border-[#2DD4BF] bg-[#2DD4BF]/8'
                            : 'border-[#272A31] bg-[#111214]'
                        }`}
                      >
                        <p className="font-mono text-xs text-[#A3A8B2]">
                          Pote {item.size}
                          {isIdeal ? ' · Ideal' : ''}
                        </p>
                        <p className="mt-1.5 font-mono text-xl font-semibold tabular-nums text-[#F6F6F3]">
                          {item.days} días
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Maintenance Protocol Details */}
              <dl className="mt-6 divide-y divide-[#272A31] border-y border-[#272A31] text-xs">
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#A3A8B2]">Envase recomendado para tu consumo</dt>
                  <dd className="font-mono font-medium tabular-nums text-[#F6F6F3]">
                    Creatina 200 Mesh · {telemetry.recommendedVariant.sizeLabel}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#A3A8B2]">Costo mensual estimado</dt>
                  <dd className="font-mono font-medium tabular-nums text-[#2DD4BF]">
                    {formatDop(telemetry.monthlyCostDop)} / mes
                  </dd>
                </div>
                <div className="flex items-center justify-between py-3">
                  <dt className="text-[#A3A8B2]">Momento sugerido</dt>
                  <dd className="text-right text-[#F6F6F3]">
                    Post-entreno o con la comida principal
                  </dd>
                </div>
              </dl>
            </div>

            {/* Direct Action */}
            <div className="mt-6 pt-2">
              <button
                type="button"
                onClick={handleAddIdeal}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-md bg-[#0F766E] px-6 text-sm font-semibold text-white transition-all duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#0C625B] active:scale-[0.98]"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Creatina {telemetry.recommendedVariant.sizeLabel} añadida al carrito
                    </span>
                  </>
                ) : (
                  <>
                    <span>
                      Añadir mi creatina ideal ({telemetry.recommendedVariant.sizeLabel} ·{' '}
                      {formatDop(telemetry.recommendedVariant.priceDop)})
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
