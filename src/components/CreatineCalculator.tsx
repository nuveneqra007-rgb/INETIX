import { useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import type { Product, ProductVariant } from '../types/store';
import { formatDop } from '../utils/format';
import { useAnimatedNumber } from '../utils/motion';

interface CreatineCalculatorProps {
  creatineProduct: Product;
  onAddRecommended: (product: Product, variant: ProductVariant, flavor: string) => void;
}

type WeightUnit = 'lb' | 'kg';
type GoalId = 'hypertrophy' | 'hybrid' | 'cognitive';

interface GoalOption {
  id: GoalId;
  label: string;
  tag: string;
  factor: number;
  summary: string;
}

const GOAL_OPTIONS: GoalOption[] = [
  {
    id: 'hypertrophy',
    label: 'Fuerza e Hipertrofia',
    tag: '0.08 g/kg',
    factor: 0.08,
    summary: 'Máxima potencia anaeróbica y recuperación entre series pesadas.',
  },
  {
    id: 'hybrid',
    label: 'Rendimiento Híbrido',
    tag: '0.068 g/kg',
    factor: 0.068,
    summary: 'Saturación estable para fuerza, carrera e intervalos de alta intensidad.',
  },
  {
    id: 'cognitive',
    label: 'Base & Enfoque',
    tag: '0.058 g/kg',
    factor: 0.058,
    summary: 'Mantenimiento diario para energía celular y rendimiento cognitivo.',
  },
];

export function CreatineCalculator({
  creatineProduct,
  onAddRecommended,
}: CreatineCalculatorProps) {
  const [unit, setUnit] = useState<WeightUnit>('lb');
  const [weightKg, setWeightKg] = useState<number>(77);
  const [trainingDays, setTrainingDays] = useState<number>(4);
  const [goal, setGoal] = useState<GoalId>('hypertrophy');
  const [addedFeedback, setAddedFeedback] = useState(false);

  const minSlider = unit === 'lb' ? 100 : 45;
  const maxSlider = unit === 'lb' ? 290 : 132;
  const displayedWeight =
    unit === 'lb' ? Math.round(weightKg * 2.20462) : Math.round(weightKg);

  const fillPercent = Math.min(
    100,
    Math.max(0, ((displayedWeight - minSlider) / (maxSlider - minSlider)) * 100)
  );

  const handleSliderChange = (rawValue: number) => {
    setWeightKg(unit === 'lb' ? rawValue / 2.20462 : rawValue);
  };

  const telemetry = useMemo(() => {
    const activeGoal = GOAL_OPTIONS.find((item) => item.id === goal) ?? GOAL_OPTIONS[0]!;
    const frequencyBonus = trainingDays >= 6 ? 0.5 : trainingDays >= 4 ? 0.2 : 0;
    const rawDailyGrams = weightKg * activeGoal.factor + frequencyBonus;
    const dailyGrams = Math.min(10, Math.max(3, Math.round(rawDailyGrams * 10) / 10));
    const saturationDays = Math.max(14, Math.min(28, Math.round(28 - (dailyGrams - 3) * 1.9)));
    const daysFor300 = Math.floor(300 / dailyGrams);
    const daysFor500 = Math.floor(500 / dailyGrams);
    const daysFor1000 = Math.floor(1000 / dailyGrams);

    const recommendedSize =
      dailyGrams <= 4.0 ? '300g' : dailyGrams <= 6.8 ? '500g' : '1kg';
    const recommendedVariant =
      creatineProduct.variants.find((v) => v.sizeLabel === recommendedSize) ??
      creatineProduct.variants[1] ??
      creatineProduct.variants[0]!;

    const monthlyCostDop =
      (recommendedVariant.priceDop / (recommendedVariant.grams / dailyGrams)) * 30;

    const rateK = 3.2 / saturationDays;
    const points: string[] = [];
    for (let day = 0; day <= 28; day += 1) {
      const sat = Math.min(1, 1 - Math.exp(-rateK * day));
      const x = 16 + (day / 28) * 328;
      const y = 84 - sat * 64;
      points.push(`${day === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`);
    }
    const curvePath = points.join(' ');
    const areaPath = `${curvePath} L344,92 L16,92 Z`;
    const satMarkerX = 16 + (saturationDays / 28) * 328;
    const satMarkerY = 84 - Math.min(1, 1 - Math.exp(-rateK * saturationDays)) * 64;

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
      curvePath,
      areaPath,
      satMarkerX,
      satMarkerY,
    };
  }, [weightKg, trainingDays, goal, creatineProduct]);

  const animDailyGrams = useAnimatedNumber(telemetry.dailyGrams, 220);
  const animMonthlyDop = useAnimatedNumber(telemetry.monthlyCostDop, 220);
  const animDays500 = useAnimatedNumber(telemetry.daysFor500, 220);
  const animSatDays = useAnimatedNumber(telemetry.saturationDays, 220);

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
    <section id="calculadora" className="border-t border-[#E4DFD4] bg-[#F5F2EB] py-20 sm:py-24">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8">
        {/* Warm Editorial Header */}
        <div className="flex flex-col gap-4 border-b border-[#E4DFD4] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="font-mono text-[11px] font-medium tracking-[0.14em] text-[#B85A34] uppercase">
              04 / Dosificación Exacta
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-[-0.035em] text-[#161513] sm:text-[38px] sm:leading-[1.08]">
              Calcula tu dosis diaria{' '}
              <span className="kx-serif font-normal text-[#B85A34]">por peso corporal.</span>
            </h2>
          </div>
          <p className="max-w-[42ch] text-sm leading-relaxed text-[#57534E]">
            La dosis fija de 5 g no sirve igual para todos. Ajusta tu peso y frecuencia para ver tu
            curva real de saturación en 28 días.
          </p>
        </div>

        {/* Instrument Panel Split on Crisp Warm Surfaces */}
        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Left Calibration Controls */}
          <div className="rounded-2xl border border-[#E4DFD4] bg-[#FFFFFF] p-6 sm:p-8 lg:col-span-6">
            <div>
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="weight-slider"
                  className="font-mono text-xs font-medium tracking-[0.08em] text-[#57534E] uppercase"
                >
                  Peso corporal
                </label>

                <div
                  role="group"
                  aria-label="Unidad de peso"
                  className="inline-flex rounded-full border border-[#E4DFD4] bg-[#F5F2EB] p-0.5"
                >
                  {(['lb', 'kg'] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setUnit(option)}
                      className={`h-7 rounded-full px-3 font-mono text-xs font-medium transition-colors duration-150 ${
                        unit === option
                          ? 'bg-[#161513] text-[#F5F2EB]'
                          : 'text-[#57534E] hover:text-[#161513]'
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-4 flex items-baseline justify-between">
                <span className="font-mono text-4xl font-semibold tracking-[-0.03em] tabular-nums text-[#161513]">
                  {displayedWeight}
                  <span className="ml-1.5 text-base font-normal text-[#8C877E]">{unit}</span>
                </span>
                <span className="font-mono text-xs tabular-nums text-[#8C877E]">
                  ≡{' '}
                  {unit === 'lb'
                    ? `${Math.round(weightKg)} kg`
                    : `${Math.round(weightKg * 2.20462)} lb`}
                </span>
              </div>

              <div className="mt-5">
                <input
                  id="weight-slider"
                  type="range"
                  min={minSlider}
                  max={maxSlider}
                  step={1}
                  value={displayedWeight}
                  onChange={(event) => handleSliderChange(Number(event.target.value))}
                  style={{ ['--kx-fill' as string]: `${fillPercent.toFixed(1)}%` }}
                  className="kinetix-slider"
                />
                <div className="mt-2.5 flex justify-between font-mono text-[11px] tabular-nums text-[#8C877E]">
                  <span>{unit === 'lb' ? '100 lb' : '45 kg'}</span>
                  <span>{unit === 'lb' ? '195 lb' : '88 kg'}</span>
                  <span>{unit === 'lb' ? '290 lb' : '132 kg'}</span>
                </div>
              </div>
            </div>

            {/* Training Frequency */}
            <div className="mt-7 border-t border-[#ECE7DC] pt-6">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-medium tracking-[0.08em] text-[#57534E] uppercase">
                  Días de entreno
                </span>
                <span className="font-mono text-xs font-medium tabular-nums text-[#B85A34]">
                  {trainingDays} sesiones / sem
                </span>
              </div>
              <div className="mt-3 grid grid-cols-6 gap-2">
                {[2, 3, 4, 5, 6, 7].map((days) => {
                  const selected = trainingDays === days;
                  return (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setTrainingDays(days)}
                      className={`h-10 rounded-lg border font-mono text-sm font-medium tabular-nums transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.95] ${
                        selected
                          ? 'border-[#161513] bg-[#161513] text-[#F5F2EB]'
                          : 'border-[#E4DFD4] bg-[#F5F2EB] text-[#57534E] hover:border-[#161513]/40 hover:text-[#161513]'
                      }`}
                    >
                      {days}d
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Objective */}
            <div className="mt-7 border-t border-[#ECE7DC] pt-6">
              <span className="block font-mono text-xs font-medium tracking-[0.08em] text-[#57534E] uppercase">
                Objetivo principal
              </span>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                {GOAL_OPTIONS.map((item) => {
                  const active = goal === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setGoal(item.id)}
                      className={`flex flex-col justify-between rounded-xl border p-3 text-left transition-[background-color,border-color,transform] duration-150 active:scale-[0.98] ${
                        active
                          ? 'border-[#B85A34] bg-[#B85A34]/8 text-[#161513]'
                          : 'border-[#E4DFD4] bg-[#F5F2EB]/60 text-[#57534E] hover:border-[#161513]/30 hover:text-[#161513]'
                      }`}
                    >
                      <span className="font-mono text-[10.5px] font-medium text-[#B85A34] tabular-nums">
                        {item.tag}
                      </span>
                      <span className="mt-1.5 text-xs font-semibold leading-snug">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#57534E]">{telemetry.goalSummary}</p>
            </div>
          </div>

          {/* Right Live Readout + Saturation Curve */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E4DFD4] bg-[#FFFFFF] p-6 sm:p-8 lg:col-span-6">
            <div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] tracking-[0.1em] text-[#57534E] uppercase">
                    Dosis diaria recomendada
                  </p>
                  <p className="mt-1.5 font-mono text-5xl font-semibold tracking-[-0.04em] tabular-nums text-[#B85A34] sm:text-[52px] leading-none">
                    {animDailyGrams.toFixed(1)}
                    <span className="ml-1.5 text-2xl font-normal text-[#161513]">g/día</span>
                  </p>
                  <p className="mt-2 font-mono text-xs tabular-nums text-[#57534E]">
                    ≡ {telemetry.scoops.toFixed(2)} scoops de 5 g · sin fase de carga
                  </p>
                </div>

                <div className="rounded-xl border border-[#E4DFD4] bg-[#F5F2EB] px-3.5 py-2.5 text-right">
                  <p className="font-mono text-[10px] tracking-[0.1em] text-[#57534E] uppercase">
                    Saturación 100%
                  </p>
                  <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#161513]">
                    Día {Math.round(animSatDays)}
                  </p>
                </div>
              </div>

              {/* 28-Day Saturation Curve in Oxidized Copper */}
              <div className="mt-6 rounded-xl border border-[#E4DFD4] bg-[#F5F2EB] p-4">
                <div className="flex items-center justify-between font-mono text-[10.5px] text-[#57534E]">
                  <span>CURVA DE SATURACIÓN MUSCULAR (28 DÍAS)</span>
                  <span className="font-semibold text-[#B85A34] tabular-nums">ATP-CP MÁX</span>
                </div>
                <svg
                  viewBox="0 0 360 106"
                  className="mt-2 h-24 w-full overflow-visible"
                  role="img"
                  aria-label={`Curva de saturación alcanzando 100% en ${telemetry.saturationDays} días`}
                >
                  <defs>
                    <linearGradient id="kxCopperSatGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#B85A34" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#B85A34" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <line x1="16" y1="20" x2="344" y2="20" stroke="#DDD7CB" strokeDasharray="3 3" />
                  <line x1="16" y1="52" x2="344" y2="52" stroke="#E4DFD4" />
                  <line x1="16" y1="92" x2="344" y2="92" stroke="#D2CBBF" />

                  <path d={telemetry.areaPath} fill="url(#kxCopperSatGrad)" />
                  <path
                    d={telemetry.curvePath}
                    fill="none"
                    stroke="#B85A34"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                  />

                  <line
                    x1={telemetry.satMarkerX}
                    y1="20"
                    x2={telemetry.satMarkerX}
                    y2="92"
                    stroke="#B85A34"
                    strokeOpacity="0.45"
                    strokeDasharray="2 3"
                  />
                  <circle
                    cx={telemetry.satMarkerX}
                    cy={telemetry.satMarkerY}
                    r="4"
                    fill="#F5F2EB"
                    stroke="#B85A34"
                    strokeWidth="2.2"
                  />

                  <text x="16" y="104" fill="#8C877E" fontSize="9" fontFamily="Geist Mono, monospace">
                    D0 (Basal)
                  </text>
                  <text
                    x={Math.min(305, Math.max(70, telemetry.satMarkerX - 18))}
                    y="14"
                    fill="#B85A34"
                    fontSize="9"
                    fontFamily="Geist Mono, monospace"
                  >
                    D{telemetry.saturationDays} · 99%
                  </text>
                  <text
                    x="344"
                    y="104"
                    textAnchor="end"
                    fill="#8C877E"
                    fontSize="9"
                    fontFamily="Geist Mono, monospace"
                  >
                    D28
                  </text>
                </svg>
              </div>

              {/* Format Duration Cards */}
              <div className="mt-5 grid grid-cols-3 gap-2.5">
                {[
                  { label: '300g', days: telemetry.daysFor300 },
                  { label: '500g', days: Math.round(animDays500) },
                  { label: '1kg', days: telemetry.daysFor1000 },
                ].map((tier) => {
                  const isIdeal = telemetry.recommendedVariant.sizeLabel === tier.label;
                  return (
                    <div
                      key={tier.label}
                      className={`rounded-xl border p-3 transition-colors duration-150 ${
                        isIdeal
                          ? 'border-[#B85A34] bg-[#B85A34]/8'
                          : 'border-[#E4DFD4] bg-[#F5F2EB]/65'
                      }`}
                    >
                      <p className="font-mono text-[10.5px] text-[#57534E]">
                        {tier.label}
                        {isIdeal ? <span className="font-semibold text-[#B85A34]"> · Ideal</span> : ''}
                      </p>
                      <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-[#161513]">
                        {tier.days} días
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 border-t border-[#ECE7DC] pt-5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#57534E]">Costo mensual proyectado</span>
                <span className="font-mono font-semibold tabular-nums text-[#B85A34]">
                  {formatDop(Math.round(animMonthlyDop))} / mes
                </span>
              </div>

              <button
                type="button"
                onClick={handleAddIdeal}
                className="group mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#B85A34] px-6 text-sm font-semibold text-[#F5F2EB] transition-[background-color,transform] duration-150 hover:bg-[#9E4A28] active:scale-[0.98]"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Formato {telemetry.recommendedVariant.sizeLabel} añadido</span>
                  </>
                ) : (
                  <>
                    <span>
                      Añadir formato ideal ({telemetry.recommendedVariant.sizeLabel} ·{' '}
                      {formatDop(telemetry.recommendedVariant.priceDop)})
                    </span>
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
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
