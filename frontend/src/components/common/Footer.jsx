import { Link } from "react-router-dom";

const contactEmail = import.meta.env.VITE_INSTITUTE_CONTACT_EMAIL;
const contactAddress = import.meta.env.VITE_INSTITUTE_ADDRESS;
const currentYear = new Date().getFullYear();

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div>
          <Link to="/" className="brand brand-light">
            <span className="brand-mark">M</span>
            <span>
              MIRROR <small>INSTITUTE</small>
            </span>
          </Link>
          <p>
            Good things take practice.
            <br />
            Come make something of it.
          </p>
        </div>
        <div className="footer-links">
          <div>
            <b>Explore</b>
            <Link to="/courses">Courses</Link>
            <Link to="/bakery-training">Bakery training</Link>
            <Link to="/cafe-training">Café training</Link>
          </div>
          <div>
            <b>Mirror</b>
            <Link to="/about">About us</Link>
            <Link to="/trainers">Our trainers</Link>
            <Link to="/facilities">Facilities</Link>
          </div>
          <div>
            <b>Say hello</b>
            <Link to="/admission">Admissions</Link>
            <Link to="/contact">Contact</Link>
            {contactEmail && <a href={`mailto:${contactEmail}`}>Email us</a>}
          </div>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {currentYear} Mirror Institute. Made with care.</span>
        <span>{contactAddress || "BAKERY · CULINARY · CAFÉ TRAINING"}</span>
      </div>
    </footer>
  );
}

export default Footer;
