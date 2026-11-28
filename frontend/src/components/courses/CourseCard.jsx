import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { photos } from "../../assets/photos";

export function CourseCard({ course, index }) {
  const pics = [photos.bread, photos.cake, photos.cafe];
  return (
    <Link
      to={course.id ? `/courses/${course.id}` : "/courses"}
      className="course-card"
    >
      <div className="course-card-image">
        <img src={course.image || pics[index % 3]} alt={course.title} />
        <span className="course-category">{course.category}</span>
      </div>
      <div className="course-card-copy">
        <div className="course-card-top">
          <span>
            {course.duration}
            {course.fees
              ? ` · ₹${Number(course.fees).toLocaleString("en-IN")}`
              : ""}
          </span>
          <ArrowRight size={17} />
        </div>
        <h3>{course.title}</h3>
        <span className="course-card-link">View program</span>
      </div>
    </Link>
  );
}
