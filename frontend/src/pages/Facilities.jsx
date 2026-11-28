import { Coffee, CookingPot, School, Sparkles } from "lucide-react";
import { photos } from "../assets/photos";
import { FeatureGrid, ImageStory, TextCTA } from "../components/common/EditorialSections";
import { PageIntro } from "../components/common/Ui";

export default function Facilities() {
  return (
    <div className="editorial-page">
      <PageIntro eyebrow="Our facilities" title={<>A place made<br />for <em>making.</em></>} description="Professional learning spaces for bakery, culinary arts and café training—set up for demonstration, practice and thoughtful collaboration." />
      <ImageStory eyebrow="Built for practice" title={<>A working kitchen is<br />a <em>living classroom.</em></>} body="Mirror brings professional tools and clear teaching spaces together, so learners can see a process, try it themselves and get useful feedback as they work." image={photos.kitchen} imageAlt="Professional training kitchen" side="right" />
      <FeatureGrid eyebrow="Spaces for every part of the craft" title={<>Room to learn. Tools to <em>practice.</em></>} items={[
        { icon: CookingPot, title: "Bakery & culinary kitchens", body: "Hands-on practical stations for baking, pastry and kitchen technique." },
        { icon: Sparkles, title: "Baking equipment", body: "Work with the tools and equipment that make precision, repetition and safe practice possible." },
        { icon: Coffee, title: "Café lab", body: "A focused setting to explore coffee preparation, service and café operations." },
        { icon: School, title: "Classrooms & demo space", body: "Spaces for demonstrations, theory, planning and sharing what you have learned." },
      ]} />
      <ImageStory eyebrow="The details matter" title={<>Good equipment.<br /><em>Better habits.</em></>} body="Safe setup, clean work surfaces and considerate use of shared equipment are part of professional craft. Learners build these habits alongside recipes and technique." image={photos.cafe} imageAlt="Coffee and café service setup" />
      <TextCTA eyebrow="See it for yourself" title={<>Your next class could start <em>here.</em></>} to="/contact" label="Plan a visit" />
    </div>
  );
}
