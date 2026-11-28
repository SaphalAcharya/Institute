import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../../services/api";
import { ErrorMessage, Loading, PageIntro } from "../common/Ui";
import CourseGrid from "./CourseGrid";
import CourseDetails from "./CourseDetails";
import { TextCTA } from "../common/EditorialSections";

export function CoursesPage() {
  return (
    <div className="editorial-page">
      <PageIntro eyebrow="The programs" title={<>Find your <em>thing.</em></>} description="Practical, people-first programs designed to turn your interest into a skill—and your skill into a career." />
      <section className="catalog-section">
        <div className="catalog-intro"><span className="section-kicker">Explore the learning paths</span><h2>Start with what <em>inspires you.</em></h2><p>Browse current published programs, compare the practical details and choose where you’d like to begin.</p></div>
        <CourseGrid />
      </section>
      <TextCTA eyebrow="Ready when you are" title={<>Find a path worth <em>practicing.</em></>} to="/admission" label="Ask about admissions" />
    </div>
  );
}

export function CourseDetailPage() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/courses/${courseId}/`)
      .then(({ data }) => setCourse(data))
      .catch(() => setError("This course is unavailable or has not been published."))
      .finally(() => setLoading(false));
  }, [courseId]);

  if (loading) return <PageIntro eyebrow="The programs" title="Loading course…"><Loading /></PageIntro>;
  if (error || !course) {
    return <PageIntro eyebrow="The programs" title="Course not found"><ErrorMessage text={error || "This course is not available."} /><Link className="text-link" to="/courses">Back to all courses <span aria-hidden="true">→</span></Link></PageIntro>;
  }

  return (
    <div className="editorial-page">
      <PageIntro eyebrow={`${course.category} · ${course.duration}`} title={<>{course.title}</>} description={course.description} />
      <section className="course-details-section"><CourseDetails course={course} /></section>
      <TextCTA eyebrow="Take your next step" title={<>Build your craft, <em>one class at a time.</em></>} to={`/admission?course=${course.id}`} label="Apply for this course" />
    </div>
  );
}
