import { useEffect, useMemo, useState } from "react";
import api, { unwrapList } from "../../services/api";
import { CourseCard } from "./CourseCard";
import { EmptyState, ErrorMessage, Loading } from "../common/Ui";

const categories = [
  ["all", "All programs"],
  ["bakery", "Bakery"],
  ["culinary", "Culinary arts"],
  ["cafe", "Café"],
  ["hospitality", "Hospitality"],
];

export default function CourseGrid({ category = "all" }) {
  const [courses, setCourses] = useState([]);
  const [selected, setSelected] = useState(category);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/courses/")
      .then(({ data }) => setCourses(unwrapList(data)))
      .catch(() => setError("We couldn’t load courses right now. Please try again shortly."))
      .finally(() => setLoading(false));
  }, []);

  const visible = useMemo(
    () => selected === "all" ? courses : courses.filter((course) => course.category === selected),
    [courses, selected],
  );

  return (
    <div className="course-catalog">
      <div className="category-filter" role="group" aria-label="Filter courses by category">
        {categories.map(([value, label]) => (
          <button key={value} className={selected === value ? "selected" : ""} onClick={() => setSelected(value)}>{label}</button>
        ))}
      </div>
      {loading ? <Loading /> : error ? <ErrorMessage text={error} /> : visible.length ? (
        <div className="course-cards">{visible.map((course, index) => <CourseCard key={course.id} course={course} index={index} />)}</div>
      ) : <EmptyState text={selected === "all" ? "New programs will appear here when an intake is published." : "There are no published courses in this category yet."} />}
    </div>
  );
}
