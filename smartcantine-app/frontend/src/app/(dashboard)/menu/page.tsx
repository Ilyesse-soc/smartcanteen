"use client";

import { useState } from "react";
import { Topbar } from "@/components/topbar";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sparkles, ChevronDown, PlayCircle, List, ShieldAlert,
  ChefHat, Lightbulb,
} from "lucide-react";
import Link from "next/link";

interface Recipe {
  id: string;
  emoji: string;
  name: string;
  sub: string;
  qty: number;
  sectionTitle: string;
  tagColor: string;
  ingredients: { name: string; qty: string }[];
  allergens: string[];
  nutrition: { value: string; label: string }[];
  tutoTitle: string;
  steps: { title: string; desc: string; tip?: string }[];
}

const recipes: Recipe[] = [
  {
    id: "entree", emoji: "🥣", name: "Velouté de Courgettes à la Ciboulette",
    sub: "Entrée chaude · Préparation 25 min · Cuisson 20 min", qty: 344,
    sectionTitle: "Entrée", tagColor: "bg-emerald-500/10 text-emerald-700",
    ingredients: [
      { name: "Courgettes bio", qty: "86 kg" }, { name: "Oignons", qty: "17 kg" },
      { name: "Crème fraîche", qty: "12 L" }, { name: "Bouillon de légumes", qty: "52 L" },
      { name: "Beurre", qty: "3,4 kg" }, { name: "Ciboulette fraîche", qty: "1,7 kg" },
      { name: "Croûtons ail", qty: "8,6 kg" }, { name: "Sel, poivre", qty: "QS" },
    ],
    allergens: ["Lait", "Gluten (croûtons)"],
    nutrition: [{ value: "145", label: "Kcal" }, { value: "6g", label: "Protéines" }, { value: "8g", label: "Lipides" }, { value: "12g", label: "Glucides" }],
    tutoTitle: "Tutoriel — Velouté de Courgettes",
    steps: [
      { title: "Préparer les légumes", desc: "Laver et couper les courgettes en rondelles de 2 cm. Émincer les oignons finement." },
      { title: "Faire suer les oignons", desc: "Dans une grande marmite, faire fondre le beurre et suer les oignons 5 min à feu moyen.", tip: "Ne pas faire dorer les oignons pour garder le velouté bien vert." },
      { title: "Cuire les courgettes", desc: "Ajouter les courgettes, le bouillon, saler. Porter à ébullition puis cuire 20 min à feu moyen." },
      { title: "Mixer et finaliser", desc: "Mixer au plongeur jusqu'à obtenir un velouté lisse. Ajouter la crème fraîche.", tip: "Garder quelques rondelles pour la décoration." },
      { title: "Dressage", desc: "Servir chaud, parsemer de croûtons ail et ciboulette ciselée." },
    ],
  },
  {
    id: "plat", emoji: "🐟", name: "Saumon Grillé, Riz Pilaf & Haricots Verts",
    sub: "Plat principal · Préparation 30 min · Cuisson 25 min", qty: 158,
    sectionTitle: "Plat Principal", tagColor: "bg-blue-500/10 text-blue-700",
    ingredients: [
      { name: "Pavés de saumon (150g)", qty: "23,7 kg" }, { name: "Riz basmati", qty: "19 kg" },
      { name: "Haricots verts", qty: "24 kg" }, { name: "Citrons", qty: "40 pcs" },
      { name: "Huile d'olive", qty: "3 L" }, { name: "Beurre", qty: "2,4 kg" },
      { name: "Aneth frais", qty: "0,8 kg" }, { name: "Sel, poivre", qty: "QS" },
    ],
    allergens: ["Poisson", "Lait"],
    nutrition: [{ value: "480", label: "Kcal" }, { value: "35g", label: "Protéines" }, { value: "18g", label: "Lipides" }, { value: "42g", label: "Glucides" }],
    tutoTitle: "Tutoriel — Saumon Grillé",
    steps: [
      { title: "Préparer le riz pilaf", desc: "Rincer le riz. Faire revenir dans l'huile d'olive 2 min, ajouter 1,5× son volume en eau bouillante, couvrir et cuire 18 min." },
      { title: "Cuire les haricots verts", desc: "Blanchir 7 min dans l'eau bouillante salée, puis refroidir dans l'eau glacée.", tip: "Le choc thermique préserve la couleur verte." },
      { title: "Griller le saumon", desc: "Assaisonner. Cuire sur plancha ou four à 200°C, 4 min par face.", tip: "Retirer quand le centre atteint 52°C à cœur." },
      { title: "Sauce citronnée & dressage", desc: "Fondre le beurre, ajouter le jus de citron et l'aneth. Dresser : riz, haricots, saumon, sauce." },
    ],
  },
  {
    id: "dessert", emoji: "🍫", name: "Fondant au Chocolat Cœur Coulant",
    sub: "Dessert · Préparation 20 min · Cuisson 12 min", qty: 280,
    sectionTitle: "Dessert", tagColor: "bg-pink-500/10 text-pink-700",
    ingredients: [
      { name: "Chocolat noir 70%", qty: "35 kg" }, { name: "Beurre", qty: "28 kg" },
      { name: "Œufs entiers", qty: "840 pcs" }, { name: "Sucre", qty: "21 kg" },
      { name: "Farine T55", qty: "8,4 kg" }, { name: "Cacao en poudre", qty: "2,8 kg" },
      { name: "Sucre glace (déco)", qty: "1,4 kg" },
    ],
    allergens: ["Œufs", "Lait", "Gluten"],
    nutrition: [{ value: "380", label: "Kcal" }, { value: "6g", label: "Protéines" }, { value: "24g", label: "Lipides" }, { value: "36g", label: "Glucides" }],
    tutoTitle: "Tutoriel — Fondant au Chocolat",
    steps: [
      { title: "Fondre chocolat + beurre", desc: "Au bain-marie ou micro-ondes par séquences de 30s. Mélanger jusqu'à texture lisse et brillante." },
      { title: "Préparer l'appareil", desc: "Fouetter œufs + sucre. Incorporer le mélange chocolat tiédi, puis la farine tamisée.", tip: "Ne pas trop travailler la pâte pour garder le moelleux." },
      { title: "Mouler et réfrigérer", desc: "Beurrer les moules, remplir aux 3/4, réfrigérer minimum 1h.", tip: "Passage au froid obligatoire pour le cœur coulant." },
      { title: "Cuire et servir", desc: "Four 200°C, 10-12 min. Dessus ferme, centre tremblant. Démouler et saupoudrer de sucre glace." },
    ],
  },
];

const summaryCards = [
  { emoji: "🥣", label: "Entrée", name: "Velouté de Courgettes", desc: "Courgettes bio, crème fraîche, croûtons ail, ciboulette", qty: 344 },
  { emoji: "🐟", label: "Plat principal", name: "Saumon Grillé", desc: "Saumon frais, riz pilaf, sauce citronnée, haricots verts", qty: 158 },
  { emoji: "🍫", label: "Dessert", name: "Fondant au Chocolat", desc: "Chocolat noir 70%, beurre, œufs, cœur coulant", qty: 280 },
];

function RecipeCard({ recipe }: Readonly<{ recipe: Recipe }>) {
  const [open, setOpen] = useState(false);
  const [tutoOpen, setTutoOpen] = useState(false);

  return (
    <Card className="overflow-hidden">
      <div
        role="button"
        tabIndex={0}
        className="w-full px-6 py-5 flex items-center justify-between cursor-pointer hover:bg-muted/50 transition-colors text-left"
        onClick={() => setOpen(!open)}
        onKeyDown={(e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") setOpen(!open); }}
      >
        <div className="flex items-center gap-3.5">
          <span className="text-[28px]">{recipe.emoji}</span>
          <div>
            <p className="font-[var(--font-sora)] font-bold text-base">{recipe.name}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{recipe.sub}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-muted rounded-full">
            <span className="font-[var(--font-sora)] font-bold text-base">{recipe.qty}</span>
            <span className="text-xs text-muted-foreground">portions</span>
          </div>
          <Button size="sm" onClick={(e: React.MouseEvent) => { e.stopPropagation(); setTutoOpen(!tutoOpen); if (!open) setOpen(true); }}>
            <PlayCircle size={14} className="mr-1" /> Tutoriel
          </Button>
          <ChevronDown size={18} className={`text-muted-foreground transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
        </div>
      </div>

      {open && (
        <CardContent className="border-t p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2.5 flex items-center gap-1.5">
                <List size={14} /> Ingrédients (×{recipe.qty})
              </p>
              <ul className="space-y-0">
                {recipe.ingredients.map((ing) => (
                  <li key={ing.name} className="flex items-center gap-2 py-1.5 text-[13px] border-b last:border-b-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                    {ing.name}
                    <span className="ml-auto font-semibold text-xs text-muted-foreground">{ing.qty}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-2.5 flex items-center gap-1.5">
                <ShieldAlert size={14} /> Allergènes
              </p>
              <div className="flex flex-wrap gap-1.5 mb-3">
                {recipe.allergens.map((a) => (
                  <span key={a} className="inline-flex items-center text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-700">{a}</span>
                ))}
              </div>
              <div className="flex gap-3">
                {recipe.nutrition.map((n) => (
                  <div key={n.label} className="flex-1 p-2.5 bg-muted rounded-lg text-center">
                    <p className="font-bold text-base">{n.value}</p>
                    <p className="text-[10px] text-muted-foreground uppercase">{n.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {tutoOpen && (
            <div className="bg-emerald-500/5 border border-emerald-500/15 rounded-xl p-6 mt-5">
              <p className="font-bold text-base text-emerald-800 mb-4 flex items-center gap-2">
                <ChefHat size={18} /> {recipe.tutoTitle}
              </p>
              {recipe.steps.map((step, i) => (
                <div key={step.title} className="flex gap-3.5 mb-4 last:mb-0 relative">
                  {i < recipe.steps.length - 1 && (
                    <div className="absolute left-[15px] top-8 bottom-[-16px] w-0.5 bg-emerald-500/20" />
                  )}
                  <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm shrink-0 relative z-10">
                    {i + 1}
                  </div>
                  <div className="flex-1 pt-1">
                    <p className="font-semibold text-sm mb-1">{step.title}</p>
                    <p className="text-[13px] text-muted-foreground leading-relaxed">{step.desc}</p>
                    {step.tip && (
                      <div className="flex items-start gap-2 mt-2 p-2.5 bg-amber-50 rounded-lg border border-amber-200 text-xs text-amber-800">
                        <Lightbulb size={14} className="shrink-0 mt-px" /> {step.tip}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}

export default function MenuPage() {
  return (
    <>
      <Topbar title="Menu du Jour" breadcrumb={[{ label: "Dashboard", href: "/" }]} />
      <main className="p-6 space-y-6 min-w-0">
        {/* Prediction Banner */}
        <Card className="bg-gradient-to-br from-emerald-500/8 to-emerald-500/2 border-emerald-500/20">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-emerald-500/12 flex items-center justify-center text-emerald-600 shrink-0">
              <Sparkles size={22} />
            </div>
            <div className="flex-1">
              <p className="font-bold text-[15px] text-emerald-800">Prédiction IA chargée — Mercredi 25 juin</p>
              <p className="text-[13px] text-muted-foreground">
                Basée sur 12 dernières semaines · Confiance 94% · <Link href="/predictions" className="text-primary font-semibold hover:underline">Modifier</Link>
              </p>
            </div>
            <div className="text-center">
              <p className="font-[var(--font-sora)] font-bold text-[28px] text-emerald-700 leading-none">344</p>
              <p className="text-xs text-muted-foreground">repas à produire</p>
            </div>
          </CardContent>
        </Card>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {summaryCards.map((card) => (
            <Card key={card.name} className="hover:shadow-lg transition-shadow duration-200">
              <CardContent className="p-5">
                <span className="text-[32px] mb-3 block">{card.emoji}</span>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground mb-1">{card.label}</p>
                <p className="font-[var(--font-sora)] font-bold text-[17px] mb-1">{card.name}</p>
                <p className="text-[13px] text-muted-foreground leading-snug mb-3">{card.desc}</p>
                <div className="flex items-center justify-between p-2.5 px-3.5 bg-muted rounded-lg">
                  <span className="text-xs text-muted-foreground">À produire</span>
                  <div>
                    <span className="font-[var(--font-sora)] font-bold text-xl">{card.qty}</span>{" "}
                    <span className="text-xs text-muted-foreground">portions</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recipe Sections */}
        {recipes.map((recipe) => (
          <div key={recipe.id}>
            <div className="font-bold text-lg mb-3 flex items-center gap-2.5">
              {recipe.emoji} {recipe.sectionTitle}
              <span className={`inline-flex items-center text-[11px] font-semibold px-2.5 py-1 rounded-full ${recipe.tagColor}`}>{recipe.qty} portions</span>
            </div>
            <RecipeCard recipe={recipe} />
          </div>
        ))}
      </main>
    </>
  );
}
