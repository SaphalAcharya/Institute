import { Award, Coffee, Croissant, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { photos } from "../../assets/photos";
import { FeatureGrid, ImageStory } from "../common/EditorialSections";

export default function TrainingHighlights() {
  return (
    <>
      <ImageStory
        eyebrow="Small groups. Real kitchens."
        title={<>Confidence comes<br />from <em>doing.</em></>}
        body="Every course balances thoughtful instruction with practical time. Make, taste, refine and repeat—with expert guidance along the way."
        image={photos.kitchen}
        imageAlt="Professional culinary training kitchen"
        link={{ to: "/facilities", label: "Explore our facilities" }}
      />
      <FeatureGrid
        eyebrow="The craft is in the details"
        title={<>A good foundation changes <em>everything.</em></>}
        items={[
          { icon: Croissant, title: "Work by hand", body: "Build reliable technique with dough, pastry, chocolate and beautifully finished plates." },
          { icon: Coffee, title: "Serve with purpose", body: "Practice coffee, food service and hospitality in a dedicated café learning environment." },
          { icon: Award, title: "Learn the standards", body: "Work cleanly, consistently and thoughtfully—the habits professional kitchens depend on." },
          { icon: Sparkles, title: "Find your own style", body: "Use guided practice to grow your confidence, judgment and personal point of view." },
        ]}
        className="home-feature-section"
      />
      <section className="practice-strip">
        <div><span className="section-kicker">Learn with intention</span><h2>Practice makes<br /><em>possibility.</em></h2></div>
        <p>Progress is a collection of small, considered repetitions. Our instructors help you understand not just what to do, but why each detail matters.</p>
        <Link className="text-link" to="/about">Our approach <span aria-hidden="true">→</span></Link>
      </section>
    </>
  );
}
