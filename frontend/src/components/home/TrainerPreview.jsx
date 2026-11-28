import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api, { unwrapList } from "../../services/api";
import { EmptyState, ErrorMessage, Loading } from "../common/Ui";
import SectionHeading from "../common/SectionHeading";

export default function TrainerPreview() {
  const [trainers, setTrainers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get("/trainers/")
      .then(({ data }) => setTrainers(unwrapList(data).slice(0, 3)))
      .catch(() => setError("Trainer profiles are unavailable right now."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="people-section">
      <SectionHeading
        eyebrow="Learn from working makers"
        title={<>Good teachers make <em>good work.</em></>}
        action={<Link className="text-link" to="/trainers">Meet the trainers <ArrowRight size={15} /></Link>}
      />
      {loading ? <Loading /> : error ? <ErrorMessage text={error} /> : trainers.length ? (
        <div className="trainer-grid">
          {trainers.map((trainer, index) => (
            <article className="trainer-card" key={trainer.id}>
              {trainer.image ? <img src={trainer.image} alt={trainer.name} loading="lazy" /> : <div className="trainer-avatar-fallback" aria-label={`${trainer.name} profile image`}><span>{trainer.name.charAt(0)}</span></div>}
              <div><span className="eyebrow">{trainer.specialty}</span><h3>{trainer.name}</h3><p>{trainer.qualifications || trainer.bio}</p></div>
            </article>
          ))}
        </div>
      ) : <EmptyState text="Meet the people behind our classes as trainer profiles are published." />}
    </section>
  );
}
