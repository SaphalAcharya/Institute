import { useEffect, useMemo, useState } from "react";
import api, { unwrapList } from "../services/api";
import { EmptyState, ErrorMessage, Loading, PageIntro } from "../components/common/Ui";
import { TextCTA } from "../components/common/EditorialSections";

export default function Gallery() {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/gallery/")
      .then(({ data }) => setItems(unwrapList(data)))
      .catch(() => setError("The gallery is unavailable right now."))
      .finally(() => setLoading(false));
  }, []);
  const categories = useMemo(() => ["all", ...new Set(items.map((item) => item.category).filter(Boolean))], [items]);
  const visible = selected === "all" ? items : items.filter((item) => item.category === selected);

  return (
    <div className="editorial-page">
      <PageIntro eyebrow="A little look around" title={<>Made with care.<br /><em>Shared with joy.</em></>} description="Small moments from the kitchens, the café lab and everything in between." />
      <section className="gallery-page-section">
        <div className="category-filter" role="group" aria-label="Filter gallery by category">{categories.map((category) => <button key={category} className={selected === category ? "selected" : ""} onClick={() => setSelected(category)}>{category === "all" ? "All moments" : category}</button>)}</div>
        {loading ? <Loading /> : error ? <ErrorMessage text={error} /> : visible.length ? <div className="gallery-grid">{visible.map((item) => <figure key={item.id}><img src={item.image} alt={item.title} loading="lazy" /><figcaption><b>{item.title}</b>{item.caption && <span>{item.caption}</span>}</figcaption></figure>)}</div> : <EmptyState text="Published studio photographs will appear here." />}
      </section>
      <TextCTA eyebrow="Come make something" title={<>Join us in the <em>kitchen.</em></>} />
    </div>
  );
}
