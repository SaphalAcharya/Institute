import { Eye, HeartHandshake, Target } from "lucide-react";
import { FeatureGrid } from "../common/EditorialSections";

export default function MissionVision() {
  return (
    <FeatureGrid
      eyebrow="What guides us"
      title={<>A thoughtful way to <em>learn.</em></>}
      className="mission-section"
      items={[
        { icon: Target, title: "Our mission", body: "Make professional craft education welcoming, rigorous and rooted in real kitchen practice." },
        { icon: Eye, title: "Our vision", body: "Help more people build meaningful futures in baking, food and hospitality." },
        { icon: HeartHandshake, title: "Our values", body: "Curiosity, generosity, care for ingredients, respect for people and pride in good work." },
      ]}
    />
  );
}
