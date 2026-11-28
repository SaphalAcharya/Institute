import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api, { unwrapList } from "../../services/api";
import { EmptyState, ErrorMessage, Loading } from "../common/Ui";
import SectionHeading from "../common/SectionHeading";

export default function GalleryPreview() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/gallery/")
      .then(({ data }) => setItems(unwrapList(data).slice(0, 4)))
      .catch(() => setError("The gallery is unavailable right now."))
      .finally(() => setLoading(false));
  }, []);
  return (
    <section className="home-gallery">
      <SectionHeading
        eyebrow="A little look around"
        title={<>Made with care.<br /><em>Shared with joy.</em></>}
        action={<Link className="text-link" to="/gallery">Visit the gallery <ArrowRight size={15} /></Link>}
      />
      {loading ? <Loading /> : error ? <ErrorMessage text={error} /> : items.length ? (
        <div className="gallery-preview-grid">{items.map((item) => <Link to="/gallery" key={item.id}><img src={item.image} alt={item.title} loading="lazy" /><span>{item.title}</span></Link>)}</div>
      ) : <EmptyState text="Studio moments will appear here as new photographs are published." />}
    </section>
  );
}
