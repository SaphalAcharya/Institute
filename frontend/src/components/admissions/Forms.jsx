import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import api, { unwrapList } from "../../services/api";
import { ErrorMessage, Field, FormCard, PageIntro } from "../common/Ui";

const contactEmail = import.meta.env.VITE_INSTITUTE_CONTACT_EMAIL;
const contactPhone = import.meta.env.VITE_INSTITUTE_CONTACT_PHONE;
const contactAddress = import.meta.env.VITE_INSTITUTE_ADDRESS;
const mapEmbedUrl = import.meta.env.VITE_INSTITUTE_MAP_EMBED_URL;

function formatErrors(error) {
  const data = error?.response?.data;
  if (typeof data === "string") return data;
  if (data && typeof data === "object") {
    return Object.entries(data)
      .map(([field, messages]) => `${field}: ${[].concat(messages).join(", ")}`)
      .join(" · ");
  }
  return "Your request could not be completed. Please try again.";
}

export function AdmissionPage() {
  const [searchParams] = useSearchParams();
  const [courses, setCourses] = useState([]);
  const [courseError, setCourseError] = useState("");
  const [state, setState] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/courses/")
      .then(({ data }) => setCourses(unwrapList(data)))
      .catch(() => setCourseError("Course choices could not be loaded. Please try again later."));
  }, []);

  async function submit(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const document = formElement.elements.document.files[0];
    if (document && document.size > 5 * 1024 * 1024) {
      setState("Supporting documents must be 5 MB or smaller.");
      return;
    }
    setBusy(true);
    setState("");
    try {
      await api.post("/admissions/", new FormData(formElement));
      setState("success");
      formElement.reset();
    } catch (error) {
      setState(formatErrors(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="editorial-page">
      <PageIntro eyebrow="Join the next intake" title={<>Make your first<br /><em>good move.</em></>} description="Share a little about yourself and your goals. Our admissions team will help you find the right program and intake." />
      {courseError && <ErrorMessage text={courseError} />}
      <FormCard title="A few details to get started" onSubmit={submit} busy={busy} success={state === "success" ? "Thanks for applying. Our admissions team will be in touch soon." : ""} error={state && state !== "success" ? state : ""}>
        <div className="form-grid">
          <Field label="Full name" name="name" required />
          <Field label="Email address" name="email" type="email" required />
          <Field label="Phone number" name="phone" type="tel" required />
          <Field label="Date of birth" name="date_of_birth" type="date" />
          <label className="field"><span>Program of interest</span><select name="course" required defaultValue={searchParams.get("course") || ""} disabled={!courses.length}><option value="" disabled>Select a course</option>{courses.map((course) => <option key={course.id} value={course.id}>{course.title}</option>)}</select></label>
          <Field label="Emergency contact" name="emergency_contact" type="tel" />
          <Field label="Address" name="address" as="textarea" className="field-full" />
          <Field label="Tell us about your goals" name="message" as="textarea" className="field-full" />
          <Field label="Supporting document (PDF, JPG or PNG)" name="document" type="file" accept=".pdf,.jpg,.jpeg,.png" helper="Optional · Maximum file size 5 MB." className="field-full" />
        </div>
      </FormCard>
      <section className="admission-steps">
        <span className="section-kicker">What happens next</span>
        <div>
          <article><b>01</b><h3>We review your details</h3><p>Our admissions team checks the application and course choice.</p></article>
          <article><b>02</b><h3>We get in touch</h3><p>We’ll follow up with next steps and answer your questions.</p></article>
          <article><b>03</b><h3>Plan your first class</h3><p>Once approved, we’ll help you prepare for your learning journey.</p></article>
        </div>
      </section>
    </div>
  );
}

export function ContactPage() {
  const [state, setState] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setBusy(true);
    setState("");
    try {
      await api.post("/inquiries/", Object.fromEntries(new FormData(formElement)));
      setState("success");
      formElement.reset();
    } catch (error) {
      setState(formatErrors(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="editorial-page">
      <PageIntro eyebrow="Come say hello" title={<>We’re all <em>ears.</em></>} description="Questions about a program or the application process? Tell us what you’d like to know—we’d love to hear from you." />
      <div className="contact-grid">
        <FormCard title="Send a note" onSubmit={submit} busy={busy} success={state === "success" ? "Your message is on its way. We’ll get back to you soon." : ""} error={state && state !== "success" ? state : ""}>
          <div className="form-grid">
            <Field label="Your name" name="name" required />
            <Field label="Email address" name="email" type="email" required />
            <Field label="Phone (optional)" name="phone" />
            <Field label="Subject" name="subject" />
            <Field label="Your message" name="message" as="textarea" required className="field-full" />
          </div>
        </FormCard>
        <aside className="contact-aside">
          <div><span className="section-kicker">Find us</span><h3>Mirror Institute</h3><p>{contactAddress || "Get in touch through the enquiry form to arrange a visit."}</p></div>
          {(contactEmail || contactPhone) && <div><span className="section-kicker">Get in touch</span><p>{contactEmail && <><a href={`mailto:${contactEmail}`}>{contactEmail}</a><br /></>}{contactPhone && <a href={`tel:${contactPhone}`}>{contactPhone}</a>}</p></div>}
          <div><span className="section-kicker">Visit hours</span><p>Monday – Saturday<br />9:00 am – 6:00 pm</p></div>
        </aside>
      </div>
      <section className="map-section">
        <div><span className="section-kicker">Find your way</span><h2>Come see the <em>kitchens.</em></h2><p>Contact us to arrange a visit. We’ll show you around our learning spaces and help you explore course options.</p></div>
        {mapEmbedUrl ? <iframe title="Mirror Institute location map" src={mapEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" /> : <div className="map-empty">Location map is not configured. Add the institute’s map embed URL to the frontend environment settings.</div>}
      </section>
    </div>
  );
}
