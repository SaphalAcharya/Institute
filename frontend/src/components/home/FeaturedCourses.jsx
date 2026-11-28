import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import api, { unwrapList } from "../../services/api";
import { CourseCard } from "../courses/CourseCard";
import { EmptyState, ErrorMessage, Loading } from "../common/Ui";
import SectionHeading from "../common/SectionHeading";

export default function FeaturedCourses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/courses/")
      .then(({ data }) => setCourses(unwrapList(data).slice(0, 3)))
      .catch(() => setError("Course listings are unavailable right now."))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="course-section">
      <SectionHeading
        eyebrow="Find your starting point"
        title={<>Learn something <em>delicious.</em></>}
        action={<Link className="text-link" to="/courses">All courses <ArrowRight size={15} /></Link>}
      />
      {loading ? <Loading /> : error ? <ErrorMessage text={error} /> : courses.length ? (
        <div className="course-cards">{courses.map((course, index) => <CourseCard key={course.id} course={course} index={index} />)}</div>
      ) : <EmptyState text="New programs will appear here when an intake is published." />}
    </section>
  );
}
