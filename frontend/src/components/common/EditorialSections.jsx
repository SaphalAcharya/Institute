import { ArrowRight, Check } from "lucide-react";
import Button from "./Button";
import SectionHeading from "./SectionHeading";

export function ImageStory({ eyebrow, title, body, image, imageAlt, link, side = "left" }) {
  return (
    <section className={`image-story image-story-${side}`}>
      <div className="image-story-photo">
        <img src={image} alt={imageAlt || title} loading="lazy" />
      </div>
      <div className="image-story-copy">
        <span className="eyebrow"><span className="eyebrow-line" />{eyebrow}</span>
        <h2>{title}</h2>
        <p>{body}</p>
        {link && <Button to={link.to} variant="outline">{link.label}</Button>}
      </div>
    </section>
  );
}

export function FeatureGrid({ eyebrow, title, items, className = "" }) {
  return (
    <section className={`feature-section ${className}`}>
      <SectionHeading eyebrow={eyebrow} title={title} />
      <div className="feature-grid">
        {items.map(({ icon: Icon, title: itemTitle, body }, index) => (
          <article className="feature-card" key={itemTitle}>
            <span className="feature-index">0{index + 1}</span>
            {Icon && <Icon aria-hidden="true" />}
            <h3>{itemTitle}</h3>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export function CheckList({ items }) {
  return (
    <ul className="editorial-checklist">
      {items.map((item) => <li key={item}><Check size={16} />{item}</li>)}
    </ul>
  );
}

export function TextCTA({ eyebrow, title, body, to = "/admission", label = "Explore admissions" }) {
  return (
    <section className="editorial-cta">
      <span className="section-kicker">{eyebrow}</span>
      <h2>{title}</h2>
      {body && <p>{body}</p>}
      <Button to={to}>{label}</Button>
      <ArrowRight className="cta-watermark" aria-hidden="true" />
    </section>
  );
}
