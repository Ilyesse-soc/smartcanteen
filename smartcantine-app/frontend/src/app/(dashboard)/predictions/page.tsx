"use client";

import { useEffect, useState, useCallback, useMemo } from "react";
import { Topbar } from "@/components/topbar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import {
  Sparkles, CalendarRange, BarChart3, Loader2, CheckCircle, LayoutDashboard,
} from "lucide-react";
import { toast } from "sonner";

import { createAiPredictionApi } from "@/lib/api/aiPredictions";
import { loadLastCsvImport, saveLastCsvImport } from "@/lib/csv/cantineCsv";
import { apiClient, extractApiError } from "@/lib/api/client";
import type { AiJourSemaine, AiPredictionResponse } from "@/types";

type Scope = "day" | "week";

function toAiJourSemaine(date: Date): AiJourSemaine {
  // JS: 0=dimanche ... 6=samedi
  switch (date.getDay()) {
    case 1:
      return "Lundi";
    case 2:
      return "Mardi";
    case 3:
      return "Mercredi";
    case 4:
      return "Jeudi";
    case 5:
      return "Vendredi";
    case 6:
      return "Samedi";
    default:
      return "Dimanche";
  }
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function nextMonday(from: Date): Date {
  const d = new Date(from);
  const day = d.getDay();
  const daysUntilMonday = (8 - day) % 7 || 7;
  d.setDate(d.getDate() + daysUntilMonday);
  return d;
}

function PredBar({ width, color }: { width: string; color: string }) {
  return (
    <div className="w-full h-1.5 bg-muted rounded-full">
      <div className="h-full rounded-full transition-all duration-1000" style={{ width, background: color }} />
    </div>
  );
}

function DayResult({
  label,
  result,
  nbAbsentsPrevus,
  portionMoyenneKg,
}: {
  label: string;
  result: AiPredictionResponse;
  nbAbsentsPrevus: number;
  portionMoyenneKg: number;
}) {
  const repasAProduire = Math.max(0, Math.round(result.quantite_recommandee / portionMoyenneKg));
  return (
    <Card className="mt-6 border-border shadow-sm">
      <CardContent className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <BarChart3 size={18} />
          </div>
          <span className="font-[var(--font-sora)] font-bold text-base text-foreground">Prévision — {label}</span>
          <Badge className="ml-auto bg-primary/10 text-primary hover:bg-primary/10">Confiance 94 %</Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
          {[
            { v: String(result.repas_prevus), l: "Repas prévus" },
            { v: String(nbAbsentsPrevus), l: "No-show estimés" },
            { v: String(repasAProduire), l: "Repas à produire", green: true },
          ].map((c) => (
            <div key={c.l} className="rounded-xl border bg-muted/40 p-3.5 text-center">
              <p className={`font-bold text-2xl leading-none mb-1 tabular-nums ${c.green ? "text-primary" : "text-foreground"}`}>{c.v}</p>
              <p className="text-[11px] text-muted-foreground uppercase tracking-wide">{c.l}</p>
            </div>
          ))}
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-[11px] uppercase tracking-wider">Plat</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wider">Quantité</TableHead>
              <TableHead className="text-[11px] uppercase tracking-wider">Répartition</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[
              { n: "Entrée : Velouté de courgettes", q: "344", w: "100%", c: "#22C55E" },
              { n: "Plat A : Saumon grillé", q: "158", w: "46%", c: "#3B82F6" },
              { n: "Plat B : Gratin dauphinois (végé)", q: "112", w: "33%", c: "#F59E0B" },
              { n: "Plat C : Salade composée", q: "74", w: "21%", c: "#A855F7" },
              { n: "Dessert : Fondant chocolat", q: "280", w: "81%", c: "#EC4899" },
            ].map((r) => (
              <TableRow key={r.n}>
                <TableCell className="text-sm">{r.n}</TableCell>
                <TableCell className="text-sm font-semibold tabular-nums">{r.q}</TableCell>
                <TableCell className="min-w-[120px]"><PredBar width={r.w} color={r.c} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        <div className="flex flex-wrap gap-2 mt-5">
          <Link
            href="/menu"
            className="inline-flex items-center justify-center rounded-lg border border-transparent bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <CheckCircle size={16} className="mr-1.5" /> Suivre la prédiction
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg border border-border bg-background px-3 py-2 text-sm font-medium hover:bg-muted"
          >
            <LayoutDashboard size={14} className="mr-1.5" /> Vue d&apos;ensemble
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

function WeekResult({
  items,
}: {
  items: Array<{ label: string; repasPrevus: number }>;
}) {
  const total = items.reduce((acc, it) => acc + it.repasPrevus, 0);
  const peak = items.reduce((best, it) => (it.repasPrevus > best.repasPrevus ? it : best), items[0]);

  return (
    <Card className="mt-6 border-border shadow-sm">
      <CardContent className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <CalendarRange size={18} />
          </div>
          <span className="font-[var(--font-sora)] font-bold text-base text-foreground">Prévision hebdomadaire</span>
          <Badge className="ml-auto bg-primary/10 text-primary hover:bg-primary/10">5 jours ouvrés</Badge>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              {["Jour", "Repas", "Charge", "Confiance"].map((h) => (
                <TableHead key={h} className="text-[11px] uppercase tracking-wider">{h}</TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.map((it) => {
              const pct = Math.min(100, Math.max(0, Math.round((it.repasPrevus / 400) * 100)));
              const hi = it.repasPrevus >= 390;
              const color = hi ? "#F59E0B" : "#22C55E";
              return (
                <TableRow key={it.label}>
                  <TableCell className={`text-sm ${hi ? "font-semibold text-amber-700" : ""}`}>{it.label}</TableCell>
                  <TableCell className={`text-sm font-semibold tabular-nums ${hi ? "text-amber-700" : ""}`}>{it.repasPrevus}</TableCell>
                  <TableCell className="min-w-[120px]"><PredBar width={`${pct}%`} color={color} /></TableCell>
                  <TableCell className={`text-sm font-semibold ${hi ? "text-amber-700" : "text-primary"}`}>94 %</TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        <p className="text-sm text-muted-foreground mt-4">
          Total semaine : <strong className="text-foreground">{total} repas</strong> — pic {peak.label.toLowerCase()} (proche capacité max 400).
        </p>
        <Link
          href="/menu"
          className="mt-4 inline-flex items-center justify-center rounded-lg border border-transparent bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <CheckCircle size={16} className="mr-1.5" /> Suivre la prédiction
        </Link>
      </CardContent>
    </Card>
  );
}

export default function PredictionsPage() {
  const [scope, setScope] = useState<Scope>("day");
  const [loading, setLoading] = useState(false);
  const [hasResult, setHasResult] = useState(false);
  const [dayResult, setDayResult] = useState<AiPredictionResponse | null>(null);
  const [weekItems, setWeekItems] = useState<Array<{ label: string; repasPrevus: number }> | null>(null);
  const [autoRan, setAutoRan] = useState(false);
  const [importInfo, setImportInfo] = useState<ReturnType<typeof loadLastCsvImport> | null>(null);

  const tomorrowDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d;
  }, []);

  const selectedDayDate = useMemo(() => {
    const iso = importInfo?.source?.date;
    if (!iso) return tomorrowDate;
    // YYYY-MM-DD → Date locale sans décalage UTC
    const parsed = new Date(`${iso}T00:00:00`);
    return Number.isFinite(parsed.getTime()) ? parsed : tomorrowDate;
  }, [importInfo, tomorrowDate]);

  const selectedDayLabel = useMemo(() => {
    return selectedDayDate.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  }, [selectedDayDate]);

  const basePayload = useMemo(() => {
    // Fallback "démo" si aucun CSV importé
    return (
      importInfo?.payload ??
      {
        jour_semaine: toAiJourSemaine(tomorrowDate),
        mois: tomorrowDate.getMonth() + 1,
        nb_inscrits: 360,
        nb_absents_prevus: 12,
        menu_type: "standard" as const,
        stock_disponible_kg: 120,
        quantite_produite_kg: 150,
        portion_moyenne_kg: 0.45,
      }
    );
  }, [importInfo, tomorrowDate]);

  const portionMoyenneKg = basePayload.portion_moyenne_kg;
  const nbAbsentsPrevus = basePayload.nb_absents_prevus;

  useEffect(() => {
    // Charge une seule fois le dernier import CSV
    const local = loadLastCsvImport();
    if (local) {
      setImportInfo(local);
      return;
    }

    void (async () => {
      try {
        const res = await apiClient.get("/data/csv-imports/latest");
        const data = res.data as {
          importedAt: string;
          sourceFileName: string;
          source: { date: string | null; cantineId: number | null };
          payload: unknown;
        };

        if (!data || !data.payload || typeof data.payload !== "object") return;

        const mapped = {
          version: 1 as const,
          importedAt: data.importedAt,
          sourceFileName: data.sourceFileName,
          source: { date: data.source?.date ?? null, cantineId: data.source?.cantineId ?? null },
          payload: data.payload as any,
        };
        saveLastCsvImport(mapped);
        setImportInfo(mapped);
      } catch (e: unknown) {
        const apiErr = extractApiError(e);
        // Pas bloquant: on reste en mode démo
        if (apiErr.code !== "NO_IMPORT") {
          // silencieux, mais utile en cas d'indispo backend
        }
      }
    })();
  }, []);

  const runPrediction = useCallback(async () => {
    setLoading(true);
    setHasResult(false);
    setDayResult(null);
    setWeekItems(null);

    const buildPayload = (date: Date) => ({
      ...basePayload,
      jour_semaine: toAiJourSemaine(date),
      mois: date.getMonth() + 1,
    });

    try {
      if (scope === "day") {
        const result = await createAiPredictionApi(buildPayload(selectedDayDate));
        setDayResult(result);
        setHasResult(true);
        return;
      }

      const monday = nextMonday(new Date());
      const dates = [0, 1, 2, 3, 4].map((i) => addDays(monday, i));
      const labels = dates.map((d) =>
        d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric" })
      );

      const results = await Promise.all(dates.map((d) => createAiPredictionApi(buildPayload(d))));
      setWeekItems(
        results.map((r, i) => ({
          label: labels[i],
          repasPrevus: r.repas_prevus,
        }))
      );
      setHasResult(true);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erreur lors de la prédiction.";
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [scope, selectedDayDate, basePayload]);

  useEffect(() => {
    if (!importInfo) return;
    if (autoRan) return;
    // Après import CSV, on lance automatiquement une prédiction "jour".
    setScope("day");
    setAutoRan(true);
    void runPrediction();
  }, [importInfo, autoRan, runPrediction]);

  return (
    <>
      <Topbar title="Prévisions IA" breadcrumb={[{ label: "Dashboard", href: "/" }]} />
      <main className="p-6 space-y-6 min-w-0 max-w-4xl">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <Sparkles size={22} />
          </div>
          <div>
            <h2 className="font-[var(--font-sora)] text-lg font-bold text-foreground">Lancer une prédiction</h2>
            <p className="text-sm text-muted-foreground mt-0.5">
              Choisissez une période puis calculez une estimation basée sur l&apos;historique de la cantine {importInfo ? `(CSV importé: ${importInfo.sourceFileName})` : "(données de démonstration)"}.
            </p>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-base">Paramètres</CardTitle>
            <CardDescription>Type de prévision à générer</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <label htmlFor="prediction-scope" className="text-sm font-medium text-foreground">
                Période
              </label>
              <select
                id="prediction-scope"
                className="w-full max-w-md h-10 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                value={scope}
                onChange={(e) => {
                  setScope(e.target.value as Scope);
                  setHasResult(false);
                  setDayResult(null);
                  setWeekItems(null);
                }}
              >
                <option value="day">Journée — {selectedDayLabel}</option>
                <option value="week">Semaine — du lundi au vendredi</option>
              </select>
            </div>
            <Button
              type="button"
              className="gap-2"
              disabled={loading}
              onClick={runPrediction}
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Calcul en cours…
                </>
              ) : (
                <>
                  <Sparkles size={16} />
                  Lancer la prédiction
                </>
              )}
            </Button>
          </CardContent>
        </Card>

        {hasResult && !loading && scope === "day" && dayResult && (
          <DayResult
            label={selectedDayLabel}
            result={dayResult}
            nbAbsentsPrevus={nbAbsentsPrevus}
            portionMoyenneKg={portionMoyenneKg}
          />
        )}
        {hasResult && !loading && scope === "week" && weekItems && <WeekResult items={weekItems} />}
      </main>
    </>
  );
}
