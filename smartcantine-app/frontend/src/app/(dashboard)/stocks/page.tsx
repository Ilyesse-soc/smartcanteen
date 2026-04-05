import { Topbar } from "@/components/topbar";
import { UnderConstruction } from "@/components/under-construction";

export default function StocksPage() {
  return (
    <>
      <Topbar title="Stocks" breadcrumb={[{ label: "Dashboard", href: "/" }]} />
      <UnderConstruction
        title="Gestion des Stocks"
        description="Suivi des niveaux de stock, alertes DLC et commandes fournisseurs."
      />
    </>
  );
}
