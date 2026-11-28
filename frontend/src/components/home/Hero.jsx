import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { photos } from "../../assets/photos";

export default function Hero() {
  return (
    <section className="hero">
      <div className="hero-copy">
        <span className="eyebrow"><span className="eyebrow-line" />Bake a life of your own</span>
        <h1>Good things<br />take <em>practice.</em></h1>
        <p>Learn the craft of baking, culinary arts and café culture—guided by people who love what they do.</p>
        <div className="hero-buttons">
          <Link to="/courses" className="button button-dark">Explore our courses <ArrowRight size={16} /></Link>
          <Link to="/about" className="text-link">Discover Mirror <ArrowRight size={15} /></Link>
        </div>
        <div className="hero-proof"><span className="proof-emblem">M</span><div><strong>Hands-on from day one</strong><small>small groups, real kitchens</small></div></div>
      </div>
      <div className="hero-visual">
        <img src={photos.hero} alt="Fresh artisan bread ready for the day" fetchPriority="high" />
        <div className="hero-note"><Sparkles size={16} /><span>Learn by doing.<br /><b>Leave ready.</b></span></div>
        <div className="hero-caption">01 / THE ART OF BREAD</div>
      </div>
    </section>
  );
}
