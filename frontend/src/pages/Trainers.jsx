import { useEffect, useState } from "react";
import api, { unwrapList } from "../services/api";
import { photos } from "../assets/photos";
import { EmptyState, ErrorMessage, Loading, PageIntro } from "../components/common/Ui";
import { ImageStory, TextCTA } from "../components/common/EditorialSections";
import SectionHeading from "../components/common/SectionHeading";

export default function Trainers() {
  const [trainers, setTrainers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/trainers/")
      .then(({ data }) => setTrainers(unwrapList(data)))
      .catch(() => setError("Trainer profiles are unavailable right now."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="editorial-page">
      <PageIntro eyebrow="The people behind the practice" title={<>Good teachers make<br /><em>good work.</em></>} description="Meet the makers who bring professional knowledge, careful feedback and generosity to the learning environment." />
      <ImageStory eyebrow="Learn from experience" title={<>People who care<br />about the <em>details.</em></>} body="Our trainers connect technique to the real pace of work. They demonstrate clearly, coach with care and make room for each learner to develop confidence." image={photos.pastry} imageAlt="A pastry chef at work" side="right" />
      <section className="people-section trainer-directory">
        <SectionHeading eyebrow="Our faculty" title={<>Meet your <em>trainers.</em></>} />
        {loading ? <Loading /> : error ? <ErrorMessage text={error} /> : trainers.length ? (
          <div className="trainer-grid">{trainers.map((trainer) => <article className="trainer-card" key={trainer.id}>{trainer.image ? <img src={trainer.image} alt={trainer.name} loading="lazy" /> : <div className="trainer-avatar-fallback" aria-label={`${trainer.name} profile image`}><span>{trainer.name.charAt(0)}</span></div>}<div><span className="eyebrow">{trainer.specialty}</span><h3>{trainer.name}</h3>{trainer.qualifications && <p className="trainer-qualification">{trainer.qualifications}</p>}<p>{trainer.bio}</p></div></article>)}</div>
        ) : <EmptyState text="Trainer profiles will be published here as the faculty directory is maintained." />}
      </section>
      <TextCTA eyebrow="Learn with guidance" title={<>A good teacher helps you <em>see more.</em></>} to="/courses" label="Explore the programs" />
    </div>
  );
}
