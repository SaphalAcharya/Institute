import { Link } from "react-router-dom";
import { ArrowRight, Clock3, CookingPot, Users } from "lucide-react";
import { photos } from "../../assets/photos";

export default function CourseDetails({ course }) {
  return (
    <>
      <div className="course-detail">
        <img src={course.image || (course.category === "cafe" ? photos.coffee : photos.pastry)} alt={course.title} />
        <div className="course-detail-panel">
          <span className="section-kicker">Program details</span>
          <h2>Learn by making.</h2>
          <dl>
            <div><dt><Clock3 size={15}/> Duration</dt><dd>{course.duration}</dd></div>
            <div><dt>Tuition</dt><dd>₹{Number(course.fees).toLocaleString("en-IN")}</dd></div>
            <div><dt><Users size={15}/> Seats available</dt><dd>{course.available_seats}</dd></div>
            <div><dt><CookingPot size={15}/> Practical sessions</dt><dd>{course.practical_sessions}</dd></div>
            <div><dt>Trainer</dt><dd>{course.trainer_name || "To be confirmed"}</dd></div>
            <div><dt>Eligibility</dt><dd>{course.eligibility || "Contact admissions for details."}</dd></div>
          </dl>
          <Link className="button button-dark" to={`/admission?course=${course.id}`}>Apply for this course <ArrowRight size={15}/></Link>
        </div>
      </div>
      {course.syllabus && <section className="syllabus-panel"><span className="section-kicker">What you’ll learn</span><h2>Course syllabus</h2><p>{course.syllabus}</p></section>}
    </>
  );
}
