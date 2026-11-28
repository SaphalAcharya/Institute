import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { photos } from "../../assets/photos";
import Hero from "./Hero";
import FeaturedCourses from "./FeaturedCourses";
import TrainingHighlights from "./TrainingHighlights";
import TrainerPreview from "./TrainerPreview";
import Testimonials from "./Testimonials";
import GalleryPreview from "./GalleryPreview";

export function Home() {
  return (
    <>
      <Hero />
      <section className="intro-section">
        <div className="section-kicker">A different kind of classroom</div>
        <div className="intro-grid">
          <h2>Make room for<br /><em>your next chapter.</em></h2>
          <div>
            <p>Great food is equal parts curiosity, care and repetition. Our hands-on programs put you in professional kitchens from day one—learning the little things that make all the difference.</p>
            <Link className="text-link" to="/about">Get to know us <ArrowRight size={15} /></Link>
          </div>
        </div>
      </section>
      <FeaturedCourses />
      <TrainingHighlights />
      <TrainerPreview />
      <Testimonials />
      <GalleryPreview />
      <section className="cta-section home-cta">
        <div className="cta-photo"><img src={photos.pastry} alt="Pastry prepared with care" loading="lazy" /></div>
        <div className="cta-copy">
          <div className="section-kicker">Your next chapter starts here</div>
          <h2>Ready to make<br /><em>something of it?</em></h2>
          <Link to="/admission" className="button button-light">Start your application <ArrowRight size={15} /></Link>
        </div>
      </section>
    </>
  );
}
