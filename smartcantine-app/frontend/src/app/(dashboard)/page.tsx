/**
 * app/(dashboard)/page.tsx — Toast si ?error=unauthorized (middleware / garde rôle).
 * Modifications : effet toast + router.replace (lignes ajoutées en tête du composant Home).
 */

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Topbar } from "@/components/topbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Utensils, Trash2, Package, CalendarClock,
  TrendingUp, TrendingDown, AlertTriangle, Clock, BarChart3, PiggyBank,
} from "lucide-react";

/** Estimation annuelle : économies liées à la baisse du gaspillage et à l’ajustement des volumes */
const SAVINGS_EUROS = 14_280;

const kpis = [
  { label: "Repas prévus aujourd'hui", value: "342", change: "+8%", up: true, sub: "vs hier · Mis à jour il y a 2 min", icon: Utensils, iconBg: "bg-emerald-500/10 text-emerald-600", changeIcon: TrendingUp },
  { label: "Taux de gaspillage", value: "−31%", change: "Réduction", up: true, sub: "vs mois dernier · Objectif −40%", icon: Trash2, iconBg: "bg-red-500/10 text-red-500", changeIcon: TrendingDown },
  { label: "Niveau des stocks", value: "94,2%", change: "Optimal", up: true, sub: "3 alertes actives", icon: Package, iconBg: "bg-blue-500/10 text-blue-500", changeIcon: null },
  { label: "Réservations", value: "141", change: "−5%", up: false, sub: "sur 148 prévus · 95,3%", icon: CalendarClock, iconBg: "bg-amber-500/10 text-amber-500", changeIcon: TrendingDown },
];

const alerts = [
  { icon: AlertTriangle, iconBg: "bg-red-50 text-red-500", text: "Stock critique : Riz basmati — seulement 2 kg restants", bold: "Stock critique :", time: "Il y a 15 min" },
  { icon: Clock, iconBg: "bg-amber-50 text-amber-600", text: "DLC proche : Yaourts nature — expire dans 2 jours", bold: "DLC proche :", time: "Il y a 1h" },
  { icon: Clock, iconBg: "bg-amber-50 text-amber-600", text: "DLC proche : Salade verte — expire demain", bold: "DLC proche :", time: "Il y a 2h" },
  { icon: BarChart3, iconBg: "bg-blue-50 text-blue-500", text: "Prévision : +15% de fréquentation attendue vendredi", bold: "Prévision :", time: "Il y a 3h" },
];

const menuItems = [
  { name: "Salade César", count: 89, color: "bg-emerald-500" },
  { name: "Poulet rôti, légumes grillés", count: 142, color: "bg-blue-500" },
  { name: "Risotto champignons (végé)", count: 67, color: "bg-amber-500" },
  { name: "Tarte aux pommes", count: 44, color: "bg-purple-500" },
];

const stocks = [
  { product: "Riz basmati", level: "2 kg", status: "Critique", variant: "destructive" as const },
  { product: "Huile d'olive", level: "4 L", status: "Bas", variant: "secondary" as const },
  { product: "Yaourts nature", level: "18 u.", status: "DLC", variant: "secondary" as const },
  { product: "Poulet", level: "28 kg", status: "OK", variant: "default" as const },
  { product: "Légumes frais", level: "45 kg", status: "OK", variant: "default" as const },
];

const reservations = [
  { initials: "JD", name: "Julien Dupont", detail: "Poulet rôti · sans gluten", time: "12:15" },
  { initials: "SL", name: "Sophie Laurent", detail: "Risotto végétarien", time: "12:30" },
  { initials: "AM", name: "Antoine Martin", detail: "Salade César", time: "12:30" },
  { initials: "CB", name: "Claire Bonnet", detail: "Poulet rôti · végan dessert", time: "12:45" },
  { initials: "PG", name: "Pierre Garcia", detail: "Salade César", time: "13:00" },
];

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("error") === "unauthorized") {
      toast.error("Vous n'avez pas accès à cette page avec votre rôle actuel.");
      router.replace("/", { scroll: false });
    }
  }, [router]);

  return (
    <>
      <Topbar title="Vue d'ensemble" breadcrumb={[{ label: "Dashboard", href: "/" }]} showNotifDot showHelpBtn />
      <main className="p-6 space-y-6 min-w-0">
        <Card className="overflow-hidden border-primary/20 bg-gradient-to-r from-primary/8 via-primary/5 to-transparent shadow-sm">
          <CardContent className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-5">
            <div className="w-14 h-14 rounded-2xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
              <PiggyBank size={28} strokeWidth={2} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                Impact financier estimé (12 derniers mois)
              </p>
              <p className="font-[var(--font-sora)] text-2xl sm:text-[28px] font-bold tracking-tight text-foreground">
                Vous avez économisé{" "}
                <span className="text-primary tabular-nums">
                  {new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(SAVINGS_EUROS)}
                </span>
              </p>
              <p className="text-sm text-muted-foreground mt-1.5 max-w-2xl">
                Grâce à la réduction du gaspillage alimentaire et aux volumes de production mieux calés sur la fréquentation réelle.
              </p>
            </div>
            <Badge className="shrink-0 bg-primary/15 text-primary hover:bg-primary/15 text-xs font-semibold px-3 py-1.5 h-fit w-fit">
              Données consolidées cantine
            </Badge>
          </CardContent>
        </Card>

        {/* KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpis.map((kpi) => {
            const Icon = kpi.icon;
            const ChangeIcon = kpi.changeIcon;
            return (
              <Card key={kpi.label} className="hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">{kpi.label}</span>
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${kpi.iconBg}`}>
                      <Icon size={18} />
                    </div>
                  </div>
                  <p className="font-[var(--font-sora)] text-[28px] font-bold tracking-tight leading-none mb-1.5">{kpi.value}</p>
                  <span className={`inline-flex items-center gap-0.5 text-[10px] font-semibold px-2 py-0.5 rounded-full ${kpi.up ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}`}>
                    {ChangeIcon && <ChangeIcon size={10} />}
                    {kpi.change}
                  </span>
                  <p className="text-[11px] text-muted-foreground mt-1">{kpi.sub}</p>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Chart + Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-[2fr_1fr] gap-6">
          {/* Chart */}
          <Card>
            <CardHeader className="pb-2 flex-row items-center justify-between">
              <CardTitle className="text-base">Prévisions vs Réalité — 7 derniers jours</CardTitle>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary">IA Prédictive</span>
            </CardHeader>
            <CardContent>
              <div className="w-full h-[220px] bg-gradient-to-b from-emerald-500/5 to-transparent rounded-lg relative overflow-hidden">
                <svg viewBox="0 0 700 200" preserveAspectRatio="none" className="w-full h-full absolute inset-0">
                  <defs>
                    <linearGradient id="gFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22C55E" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#22C55E" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <path d="M0,140 C50,130 100,100 150,110 C200,120 250,60 300,70 C350,80 400,40 450,50 C500,60 550,30 600,25 C650,20 700,35 700,35 L700,200 L0,200 Z" fill="url(#gFill)" />
                  <path d="M0,140 C50,130 100,100 150,110 C200,120 250,60 300,70 C350,80 400,40 450,50 C500,60 550,30 600,25 C650,20 700,35 700,35" fill="none" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M0,145 C50,140 100,108 150,115 C200,125 250,68 300,78 C350,85 400,48 450,55 C500,65 550,38 600,30 C650,28 700,40 700,40" fill="none" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="6,4" strokeLinecap="round" />
                  <circle cx="600" cy="25" r="5" fill="#22C55E" />
                  <circle cx="600" cy="30" r="5" fill="#94A3B8" />
                </svg>
              </div>
              <div className="flex justify-between mt-3 text-[11px] text-muted-foreground">
                {["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"].map((d) => <span key={d}>{d}</span>)}
              </div>
              <div className="flex gap-5 mt-3">
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className="w-3 h-0.5 bg-emerald-500 rounded-full inline-block" /> Prévisions IA</span>
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className="w-3 h-0.5 bg-slate-400 rounded-full inline-block border-dashed" /> Réalité</span>
              </div>
            </CardContent>
          </Card>

          {/* Alerts */}
          <Card>
            <CardHeader className="pb-2 flex-row items-center justify-between">
              <CardTitle className="text-base">Alertes</CardTitle>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-destructive/10 text-destructive">3 actives</span>
            </CardHeader>
            <CardContent className="space-y-0">
              {alerts.map((alert, i) => {
                const Icon = alert.icon;
                return (
                  <div key={i} className={`flex items-start gap-3 py-3.5 ${i < alerts.length - 1 ? "border-b" : ""}`}>
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${alert.iconBg}`}>
                      <Icon size={14} />
                    </div>
                    <div>
                      <p className="text-[13px] leading-snug"><strong>{alert.bold}</strong> {alert.text.replace(alert.bold, "")}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{alert.time}</p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* Bottom Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Menu */}
          <Card>
            <CardHeader className="pb-2 flex-row items-center justify-between">
              <CardTitle className="text-base">Menu du jour</CardTitle>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-primary/10 text-primary">Mardi</span>
            </CardHeader>
            <CardContent>
              {menuItems.map((item) => (
                <div key={item.name} className="flex items-center gap-3 py-3 border-b last:border-b-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${item.color}`} />
                  <span className="flex-1 text-sm">{item.name}</span>
                  <span className="font-bold text-sm">{item.count}</span>
                </div>
              ))}
              <div className="mt-4 space-y-1.5">
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Capacité réservée</span>
                  <span className="font-semibold text-foreground">342 / 400</span>
                </div>
                <Progress value={85.5} className="h-1.5" />
              </div>
            </CardContent>
          </Card>

          {/* Stocks */}
          <Card>
            <CardHeader className="pb-0">
              <CardTitle className="text-base">Stocks critiques</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-[11px] uppercase tracking-wider">Produit</TableHead>
                    <TableHead className="text-[11px] uppercase tracking-wider">Niveau</TableHead>
                    <TableHead className="text-[11px] uppercase tracking-wider">Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stocks.map((s) => (
                    <TableRow key={s.product}>
                      <TableCell className="text-sm">{s.product}</TableCell>
                      <TableCell className="text-sm font-bold">{s.level}</TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          s.status === "Critique" ? "bg-destructive/10 text-destructive" :
                          s.status === "OK" ? "bg-primary/10 text-primary" :
                          "bg-amber-500/10 text-amber-700"
                        }`}>
                          {s.status}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Reservations */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Dernières réservations</CardTitle>
            </CardHeader>
            <CardContent>
              {reservations.map((r) => (
                <div key={r.initials + r.time} className="flex items-center gap-3 py-2.5 border-b last:border-b-0">
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-muted text-[11px] font-bold">{r.initials}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-semibold truncate">{r.name}</p>
                    <p className="text-[11px] text-muted-foreground truncate">{r.detail}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{r.time}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </main>
    </>
  );
}
