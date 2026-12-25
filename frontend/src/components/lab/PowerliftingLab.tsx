import { useState } from "react";
import { classifyLifter, fetchProfileMap } from "../../api/client";
import type { LifterProfile, LifterRequest, LifterResponse, ProfileMapResponse } from "../../api/types";
import { useLabQuery } from "../../api/useLabQuery";
import { AXIS_TEXT, ControlCard, LabLayout, LegendItem, Slider, Stat, ToggleGroup } from "./controls";

const PROFILES: Record<LifterProfile, { name: string; color: string }> = {
  squat: { name: "Squatter", color: "var(--accent-amber)" },
  bench: { name: "Bencher", color: "var(--accent-emerald)" },
  deadlift: { name: "Deadlifter", color: "var(--accent-cyan)" },
};
const PROFILE_IDS = Object.keys(PROFILES) as LifterProfile[];

const W = 680;
const H = 350;
const PAD = { left: 48, right: 12, top: 12, bottom: 40 };
const BENCH: [number, number] = [12, 34];
const DEADLIFT: [number, number] = [30, 54];

function ProfileMap({ map, lifter }: { map: ProfileMapResponse | undefined; lifter: LifterResponse }) {
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const x = (v: number) => PAD.left + ((v - BENCH[0]) / (BENCH[1] - BENCH[0])) * plotW;
  const y = (v: number) => PAD.top + plotH - ((v - DEADLIFT[0]) / (DEADLIFT[1] - DEADLIFT[0])) * plotH;
  const cellW = plotW / (BENCH[1] - BENCH[0]);
  const cellH = plotH / (DEADLIFT[1] - DEADLIFT[0]);
  const peak = Math.log(Math.max(2, ...(map?.cells.map((c) => c.athletes) ?? [])));
  const clamp = (v: number, [lo, hi]: [number, number]) => Math.min(hi - 0.4, Math.max(lo + 0.4, v));
  const px = x(clamp(lifter.shares.bench, BENCH));
  const py = y(clamp(lifter.shares.deadlift, DEADLIFT));

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Map of athletes by bench and deadlift share. You are in the ${PROFILES[lifter.profile].name} group`}
      className="w-full h-auto"
    >
      {map?.cells
        .filter((c) => c.bench > BENCH[0] && c.bench < BENCH[1] && c.deadlift > DEADLIFT[0] && c.deadlift < DEADLIFT[1])
        .map((c) => (
          <rect
            key={`${c.bench}-${c.deadlift}-${c.profile}`}
            x={x(c.bench - 0.5) + 1}
            y={y(c.deadlift + 0.5) + 1}
            width={cellW - 2}
            height={cellH - 2}
            rx={2}
            fill={PROFILES[c.profile].color}
            fillOpacity={0.08 + 0.62 * (Math.log(c.athletes) / peak) ** 2}
          />
        ))}
      <path d={`M${PAD.left},${PAD.top} V${PAD.top + plotH} H${W - PAD.right}`} fill="none" stroke="currentColor" strokeOpacity={0.22} />
      {[15, 20, 25, 30].map((v) => (
        <text key={v} x={x(v)} y={H - PAD.bottom + 16} textAnchor="middle" className={AXIS_TEXT}>{v}%</text>
      ))}
      {[35, 40, 45, 50].map((v) => (
        <text key={v} x={PAD.left - 6} y={y(v) + 4} textAnchor="end" className={AXIS_TEXT}>{v}%</text>
      ))}
      <text x={PAD.left + plotW / 2} y={H - 6} textAnchor="middle" className={AXIS_TEXT}>Bench press share of total</text>
      <text transform={`translate(12 ${PAD.top + plotH / 2}) rotate(-90)`} textAnchor="middle" className={AXIS_TEXT}>Deadlift share</text>
      <circle cx={px} cy={py} r={9} fill="var(--bg-primary)" stroke="var(--text-primary)" strokeWidth={3} />
      <circle cx={px} cy={py} r={3.5} fill={PROFILES[lifter.profile].color} />
      <text
        x={px + (px > W - 90 ? -15 : 15)}
        y={py + 5}
        textAnchor={px > W - 90 ? "end" : "start"}
        className="fill-[var(--text-primary)] text-[15px] font-semibold"
        style={{ paintOrder: "stroke", stroke: "var(--bg-primary)", strokeWidth: 4 }}
      >
        You
      </text>
    </svg>
  );
}

export function PowerliftingLab() {
  const [params, setParams] = useState<LifterRequest>({
    sex: "M",
    bodyweight_kg: 83,
    squat_kg: 200,
    bench_kg: 130,
    deadlift_kg: 240,
  });
  const patch = (next: Partial<LifterRequest>) => setParams((prev) => ({ ...prev, ...next }));
  const query = useLabQuery(classifyLifter, params);
  const map = useLabQuery(fetchProfileMap, null).result?.data;
  const data = query.result?.data;
  const group = map?.profiles.find((p) => p.profile === data?.profile);

  return (
    <LabLayout
      query={query}
      headline={
        data
          ? `You are a ${PROFILES[data.profile].name}${group && map ? `, like ${Math.round((group.athletes / map.athletes) * 100)}% of athletes` : ""}.`
          : "Finding your profile…"
      }
      controls={
        <>
          <ControlCard>
            <ToggleGroup
              label="Category"
              options={[
                { id: "M", label: "Men" },
                { id: "F", label: "Women" },
              ]}
              selected={[params.sex]}
              onToggle={(sex) => patch({ sex })}
            />
            <Slider label="Body weight" value={params.bodyweight_kg} display={`${params.bodyweight_kg} kg`} min={40} max={180} step={1} onChange={(v) => patch({ bodyweight_kg: v })} />
          </ControlCard>
          <ControlCard>
            <Slider label="Squat" value={params.squat_kg} display={`${params.squat_kg} kg`} min={20} max={450} step={2.5} onChange={(v) => patch({ squat_kg: v })} />
            <Slider label="Bench press" value={params.bench_kg} display={`${params.bench_kg} kg`} min={20} max={300} step={2.5} accent="accent-emerald-600" onChange={(v) => patch({ bench_kg: v })} />
            <Slider label="Deadlift" value={params.deadlift_kg} display={`${params.deadlift_kg} kg`} min={20} max={450} step={2.5} accent="accent-sky-600" onChange={(v) => patch({ deadlift_kg: v })} />
          </ControlCard>
        </>
      }
      note={
        <>
          K-means (K = 3) on each lift's share of the total, for {map?.athletes.toLocaleString("en-US") ?? "all"} raw results from
          national meets, January 2021 to October 2025. Percentile compares Goodlift points within the same sex. This page uses
          data from the OpenPowerlifting project, openpowerlifting.org.
        </>
      }
    >
      {data && (
        <>
          <div className="flex flex-wrap gap-4 text-xs text-[var(--text-secondary)] mb-3">
            {PROFILE_IDS.map((id) => (
              <LegendItem key={id} color={PROFILES[id].color}>{PROFILES[id].name}</LegendItem>
            ))}
          </div>
          <ProfileMap map={map} lifter={data} />
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-[var(--border-subtle)]">
            <Stat label="Total" value={`${data.total_kg} kg`} />
            <Stat
              label="Squat · Bench · Deadlift"
              value={`${PROFILE_IDS.map((id) => Math.round(data.shares[id])).join(" · ")}%`}
              color={PROFILES[data.profile].color}
            />
            <Stat label="Goodlift points" value={data.goodlift_points.toFixed(1)} />
            <Stat label="Stronger than" value={`${data.percentile_same_sex.toFixed(0)}% of ${params.sex === "M" ? "men" : "women"}`} />
          </div>
        </>
      )}
    </LabLayout>
  );
}
