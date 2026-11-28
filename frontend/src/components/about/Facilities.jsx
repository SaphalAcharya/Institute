import { Coffee, CookingPot, School } from "lucide-react";
import { Link } from "react-router-dom";
import { FeatureGrid } from "../common/EditorialSections";

export default function Facilities() {
  return (
    <section className="facilities-summary">
      <FeatureGrid
        eyebrow="Space for the work"
        title={<>A working kitchen is a <em>living classroom.</em></>}
        items={[
          { icon: CookingPot, title: "Production kitchens", body: "Dedicated practical spaces for bakery, pastry and culinary sessions." },
          { icon: Coffee, title: "Café training lab", body: "A focused environment for barista craft, service flow and café operations." },
          { icon: School, title: "Learning rooms", body: "Comfortable spaces for demonstrations, theory, reflection and group work." },
        ]}
      />
      <Link className="text-link" to="/facilities">Explore our facilities <span aria-hidden="true">→</span></Link>
    </section>
  );
}
