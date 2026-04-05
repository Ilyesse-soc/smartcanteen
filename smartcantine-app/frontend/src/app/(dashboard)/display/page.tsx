import { Topbar } from "@/components/topbar";
import { UnderConstruction } from "@/components/under-construction";

export default function DisplayPage() {
  return (
    <>
      <Topbar title="Écran cantine" breadcrumb={[{ label: "Dashboard", href: "/" }]} />
      <UnderConstruction
        title="Écran Cantine"
        description="Affichage en temps réel du menu, des disponibilités et des informations nutritionnelles."
      />
    </>
  );
}
