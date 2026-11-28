import { Link } from "react-router-dom";
import { Coffee, Croissant, HeartHandshake, Sparkles } from "lucide-react";
import { photos } from "../../assets/photos";
import { FeatureGrid, ImageStory, TextCTA } from "../common/EditorialSections";
import { PageIntro } from "../common/Ui";
import CourseGrid from "../courses/CourseGrid";

const bakeryTopics = [
  { title: "Bread & fermentation", body: "Work through mixing, gluten development, shaping, proofing and the patience behind a well-made loaf.", image: photos.bread },
  { title: "Pastry & viennoiserie", body: "Build confidence with lamination, pastry doughs, creams, fillings and clean, balanced finishes.", image: photos.pastry },
  { title: "Cake & chocolate", body: "Practice cake assembly, decoration, chocolate handling and thoughtful presentation.", image: photos.cake },
];
const cafeTopics = [
  { title: "Barista & espresso", body: "Dial in equipment, understand extraction, texture milk and make each drink with consistency.", image: photos.coffee },
  { title: "Coffee brewing", body: "Explore grind, water, ratio and time across espresso and considered manual brewing.", image: photos.cafe },
  { title: "Café & hospitality", body: "Learn service flow, guest care, food service, daily operations and the details behind a welcoming café.", image: photos.kitchen },
];

export function BakeryPage() {
  return (
    <div className="editorial-page">
      <PageIntro eyebrow="Bakery training" title={<>From first fold<br />to finished <em>loaf.</em></>} description="Build the hands-on skills behind artisan bread, pastry, celebration cakes and chocolate in a learning environment shaped around practice." />
      <ImageStory eyebrow="A craft of patience" title={<>Learn the feel of<br /><em>good dough.</em></>} body="Bakery practice brings together ingredients, temperature, timing and touch. Work through each stage with guidance, then repeat until the process starts to feel like your own." image={photos.bread} imageAlt="Artisan bread and bakery preparation" side="right" />
      <TopicGrid eyebrow="A world of bakery craft" title={<>Make more than <em>one thing.</em></>} topics={bakeryTopics} />
      <FeatureGrid eyebrow="Practice that builds confidence" title={<>From bench work to <em>beautiful finish.</em></>} items={[
        { icon: Croissant, title: "Repeat core techniques", body: "Practice weighing, mixing, shaping, temperature control and clean work habits." },
        { icon: Sparkles, title: "Develop your eye", body: "Notice proof, texture, colour and finish, then use those observations in the next bake." },
        { icon: HeartHandshake, title: "Work as a kitchen team", body: "Share stations, communicate clearly and respect the pace of a professional kitchen." },
      ]} />
      <section className="program-course-section"><div className="catalog-intro"><span className="section-kicker">Current bakery programs</span><h2>Find your next <em>practice.</em></h2></div><CourseGrid category="bakery" /></section>
      <TextCTA eyebrow="Make something by hand" title={<>Start your bakery <em>chapter.</em></>} to="/admission" label="Ask about bakery admissions" />
    </div>
  );
}

export function CafePage() {
  return (
    <div className="editorial-page">
      <PageIntro eyebrow="Café training" title={<>The art of a<br /><em>great coffee moment.</em></>} description="Explore barista craft, coffee brewing, café management, food service and hospitality. Practice the details that turn service into an experience." />
      <ImageStory eyebrow="Care in every cup" title={<>A good service<br />starts <em>before the pour.</em></>} body="Learn to prepare a station, understand the equipment, build consistency in the cup and take care of the person across the counter. Coffee craft and hospitality belong together." image={photos.coffee} imageAlt="Coffee brewing in a café" />
      <TopicGrid eyebrow="A complete café practice" title={<>More than a cup of <em>coffee.</em></>} topics={cafeTopics} />
      <FeatureGrid eyebrow="Learn the rhythm of service" title={<>Craft, care and <em>good flow.</em></>} items={[
        { icon: Coffee, title: "Build barista technique", body: "Practice espresso setup, extraction, milk texture and consistent drink preparation." },
        { icon: Sparkles, title: "Understand the café", body: "Learn how preparation, stock, cleanliness and service flow support a smooth shift." },
        { icon: HeartHandshake, title: "Welcome every guest", body: "Build attentive communication, food service and hospitality habits." },
      ]} />
      <section className="program-course-section"><div className="catalog-intro"><span className="section-kicker">Current café programs</span><h2>Find your next <em>practice.</em></h2></div><CourseGrid category="cafe" /></section>
      <TextCTA eyebrow="Your next shift begins here" title={<>Make space for your <em>craft.</em></>} to="/admission" label="Ask about café admissions" />
    </div>
  );
}

function TopicGrid({ eyebrow, title, topics }) {
  return (
    <section className="topic-section"><div className="catalog-intro"><span className="section-kicker">{eyebrow}</span><h2>{title}</h2></div><div className="topic-grid">{topics.map((topic, index) => <article className="topic-card" key={topic.title}><img src={topic.image} alt={topic.title} loading="lazy" /><div><span className="feature-index">0{index + 1}</span><h3>{topic.title}</h3><p>{topic.body}</p></div></article>)}</div></section>
  );
}

