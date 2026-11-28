import { useEffect, useState } from "react";
import api, { unwrapList } from "../../services/api";
import { EmptyState, ErrorMessage, Loading } from "../common/Ui";
import SectionHeading from "../common/SectionHeading";

export default function Testimonials() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/testimonials/")
      .then(({ data }) => setStories(unwrapList(data)))
      .catch(() => setError("Learner stories are unavailable right now."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="testimonial-section">
      <SectionHeading eyebrow="In their own words" title={<>The work speaks <em>for itself.</em></>} />
      {loading ? <Loading /> : error ? <ErrorMessage text={error} /> : stories.length ? (
        <div className="testimonial-grid">{stories.map((story) => (
          <figure className="testimonial-card" key={story.id}>
            <span className="quote-mark" aria-hidden="true">“</span>
            <blockquote>{story.quote}</blockquote>
            <figcaption>{story.image && <img src={story.image} alt="" loading="lazy" />}<span><b>{story.author}</b><small>{story.course_title}</small></span></figcaption>
          </figure>
        ))}</div>
      ) : <EmptyState text="Student stories will appear here when graduates choose to share them." />}
    </section>
  );
}
