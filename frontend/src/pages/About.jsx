import { PageIntro } from "../components/common/Ui";
import { ImageStory, TextCTA } from "../components/common/EditorialSections";
import InstituteStory from "../components/about/InstituteStory";
import MissionVision from "../components/about/MissionVision";
import Facilities from "../components/about/Facilities";
import { photos } from "../assets/photos";

export default function About() {
  return (
    <div className="editorial-page">
      <PageIntro eyebrow="Our institute" title={<>A craft worth<br /><em>mastering.</em></>} description="A contemporary institute for the next generation of bakers, chefs and hospitality professionals. Learn by doing, create with purpose, and grow into a career you love." />
      <InstituteStory />
      <MissionVision />
      <ImageStory eyebrow="How we teach" title={<>Understand the why.<br /><em>Practice the how.</em></>} body="Demonstrations make technique visible. Guided practice turns technique into habit. Feedback helps learners notice what changed—and what to try next. We bring those pieces together in an encouraging, professionally minded environment." image={photos.pastry} imageAlt="Pastry preparation in a professional kitchen" />
      <Facilities />
      <TextCTA eyebrow="Start where curiosity leads" title={<>Good things take <em>practice.</em></>} body="Explore the programs and find the next step that feels right for you." to="/courses" label="Explore all courses" />
    </div>
  );
}
