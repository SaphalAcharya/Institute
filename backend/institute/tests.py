from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from django.test import TestCase
from rest_framework.test import APIClient
from .models import Certificate, Course, CourseNote, Student, Testimonial, Trainer
import tempfile


class PublicCourseApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        Course.objects.create(title="Published", description="A course", category="bakery", duration="8 weeks", fees=1000, status="published")
        Course.objects.create(title="Draft", description="Not public", category="bakery", duration="8 weeks", fees=1000)

    def test_public_can_only_list_published_courses(self):
        response = self.client.get("/api/courses/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["title"] for item in response.data["results"]], ["Published"])

    def test_student_cannot_create_course(self):
        user = get_user_model().objects.create_user(username="student", email="student@example.com", password="long-password", role="student")
        self.client.force_authenticate(user)
        response = self.client.post("/api/courses/", {"title": "No", "description": "x", "category": "bakery", "duration": "1 week", "fees": "50"})
        self.assertEqual(response.status_code, 403)

    def test_public_cannot_read_admission_records(self):
        from .models import Admission
        Admission.objects.create(name="Private applicant", email="applicant@example.com", phone="123", course=Course.objects.get(title="Published"))
        response = self.client.get("/api/admissions/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["results"], [])

    def test_public_can_submit_admissions_and_contact_inquiries(self):
        course = Course.objects.get(title="Published")
        admission = self.client.post("/api/admissions/", {
            "name": "Public applicant",
            "email": "public@example.com",
            "phone": "1234567890",
            "course": course.pk,
            "message": "Interested in the next intake.",
        }, format="json")
        inquiry = self.client.post("/api/inquiries/", {
            "name": "Website visitor",
            "email": "visitor@example.com",
            "subject": "Course question",
            "message": "Could you share more details?",
        }, format="json")
        self.assertEqual(admission.status_code, 201, admission.data)
        self.assertEqual(inquiry.status_code, 201, inquiry.data)

    def test_published_testimonials_are_public_and_drafts_are_hidden(self):
        Testimonial.objects.create(author="Published learner", course_title="Bread", quote="The class changed my technique.", published=True)
        Testimonial.objects.create(author="Draft learner", course_title="Pastry", quote="Not ready for publication.", published=False)
        response = self.client.get("/api/testimonials/")
        self.assertEqual(response.status_code, 200)
        self.assertEqual([item["author"] for item in response.data["results"]], ["Published learner"])

    def test_admission_document_is_uploaded_and_requires_staff_to_download(self):
        with tempfile.TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                upload = SimpleUploadedFile("portfolio.pdf", b"%PDF-1.4 example", content_type="application/pdf")
                response = self.client.post("/api/admissions/", {
                    "name": "Document applicant",
                    "email": "document@example.com",
                    "phone": "1234567890",
                    "course": Course.objects.get(title="Published").pk,
                    "document": upload,
                }, format="multipart")
                self.assertEqual(response.status_code, 201, response.data)
                self.assertTrue(response.data["document_available"])
                self.assertNotIn("document", response.data)
                download_url = f"/api/admissions/{response.data['id']}/document_download/"
                self.assertIn(self.client.get(download_url).status_code, (401, 403))

                staff = get_user_model().objects.create_user(
                    username="documentstaff",
                    email="documentstaff@example.com",
                    password="long-password",
                    role="staff",
                )
                self.client.force_authenticate(staff)
                download = self.client.get(download_url)
                self.assertEqual(download.status_code, 200)
                self.assertEqual(download["Content-Disposition"], 'attachment; filename="portfolio.pdf"')
                download.close()

    def test_staff_account_endpoint_is_admin_only(self):
        staff = get_user_model().objects.create_user(username="staff", email="staff@example.com", password="long-password", role="staff")
        self.client.force_authenticate(staff)
        self.assertEqual(self.client.get("/api/staff/").status_code, 403)

        admin = get_user_model().objects.create_user(username="admin", email="admin@example.com", password="long-password", role="admin")
        self.client.force_authenticate(admin)
        self.assertEqual(self.client.get("/api/staff/").status_code, 200)

    def test_staff_can_create_student_with_hashed_password(self):
        admin = get_user_model().objects.create_user(username="admin2", email="admin2@example.com", password="long-password", role="admin")
        self.client.force_authenticate(admin)
        response = self.client.post("/api/students/", {
            "student_id": "MI000111",
            "courses": [Course.objects.get(title="Published").pk],
            "user": {
                "username": "newstudent",
                "email": "newstudent@example.com",
                "first_name": "New",
                "last_name": "Student",
                "password": "secure-password-123",
            },
        }, format="json")
        self.assertEqual(response.status_code, 201, response.data)
        student_user = get_user_model().objects.get(username="newstudent")
        self.assertTrue(student_user.check_password("secure-password-123"))
        self.assertEqual(list(student_user.student_profile.courses.values_list("title", flat=True)), ["Published"])

    def test_trainer_uploads_notes_and_only_enrolled_students_can_download(self):
        trainer_user = get_user_model().objects.create_user(
            username="notes-trainer",
            email="notes-trainer@example.com",
            password="long-password",
            role="staff",
        )
        trainer = Trainer.objects.create(name="Notes Trainer", specialty="Bakery", user=trainer_user)
        course = Course.objects.get(title="Published")
        course.trainer = trainer
        course.save()
        student_user = get_user_model().objects.create_user(
            username="notes-student",
            email="notes-student@example.com",
            password="long-password",
            role="student",
        )
        student = Student.objects.create(user=student_user, student_id="MI000222")
        student.courses.add(course)
        other_user = get_user_model().objects.create_user(
            username="other-student",
            email="other-student@example.com",
            password="long-password",
            role="student",
        )
        Student.objects.create(user=other_user, student_id="MI000223")

        with tempfile.TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                self.client.force_authenticate(trainer_user)
                response = self.client.post("/api/course-notes/", {
                    "course": course.pk,
                    "title": "Week one",
                    "description": "Bread basics",
                    "file": SimpleUploadedFile("week-one.pdf", b"%PDF-1.4 notes", content_type="application/pdf"),
                }, format="multipart")
                self.assertEqual(response.status_code, 201, response.data)
                self.assertEqual(response.data["course_title"], course.title)

                view_url = f"/api/course-notes/{response.data['id']}/view/"
                self.client.force_authenticate(student_user)
                notes = self.client.get("/api/course-notes/")
                self.assertEqual(notes.status_code, 200)
                self.assertEqual(len(notes.data["results"]), 1)
                note_view = self.client.get(view_url)
                self.assertEqual(note_view.status_code, 200)
                self.assertEqual(note_view["Content-Type"], "application/pdf")
                self.assertIn("inline", note_view["Content-Disposition"])
                note_view.close()

                self.client.force_authenticate(other_user)
                self.assertEqual(self.client.get("/api/course-notes/").data["results"], [])
                self.assertEqual(self.client.get(view_url).status_code, 404)
                denied_upload = self.client.post("/api/course-notes/", {
                    "course": course.pk,
                    "title": "Student upload",
                    "file": SimpleUploadedFile("student.pdf", b"%PDF-1.4 notes", content_type="application/pdf"),
                }, format="multipart")
                self.assertEqual(denied_upload.status_code, 403)

    def test_course_notes_reject_unassigned_trainers_and_non_pdf_files(self):
        trainer_user = get_user_model().objects.create_user(
            username="unassigned-trainer",
            email="unassigned-trainer@example.com",
            password="long-password",
            role="staff",
        )
        Trainer.objects.create(name="Unassigned Trainer", specialty="Bakery", user=trainer_user)
        course = Course.objects.get(title="Published")
        self.client.force_authenticate(trainer_user)
        unassigned = self.client.post("/api/course-notes/", {
            "course": course.pk,
            "title": "Not allowed",
            "file": SimpleUploadedFile("notes.pdf", b"%PDF-1.4 notes", content_type="application/pdf"),
        }, format="multipart")
        self.assertEqual(unassigned.status_code, 403)

        course.trainer = trainer_user.trainer_profile
        course.save()
        invalid_file = self.client.post("/api/course-notes/", {
            "course": course.pk,
            "title": "Wrong file",
            "file": SimpleUploadedFile("notes.txt", b"not a pdf", content_type="text/plain"),
        }, format="multipart")
        self.assertEqual(invalid_file.status_code, 400)
        self.assertEqual(CourseNote.objects.count(), 0)

    def test_staff_uploads_certificate_and_only_student_can_view_their_own(self):
        admin = get_user_model().objects.create_user(
            username="certificate-admin",
            email="certificate-admin@example.com",
            password="long-password",
            role="admin",
        )
        student_user = get_user_model().objects.create_user(
            username="certificate-student",
            email="certificate-student@example.com",
            password="long-password",
            role="student",
        )
        student = Student.objects.create(user=student_user, student_id="MI000224")
        other_user = get_user_model().objects.create_user(
            username="certificate-other",
            email="certificate-other@example.com",
            password="long-password",
            role="student",
        )
        Student.objects.create(user=other_user, student_id="MI000225")
        course = Course.objects.get(title="Published")

        with tempfile.TemporaryDirectory() as media_root:
            with override_settings(MEDIA_ROOT=media_root):
                self.client.force_authenticate(admin)
                response = self.client.post("/api/certificates/", {
                    "student": student.pk,
                    "course": course.pk,
                    "certificate_number": "CERT-MI000224",
                    "issued_at": "2026-11-28",
                    "file": SimpleUploadedFile("certificate.pdf", b"%PDF-1.4 certificate", content_type="application/pdf"),
                }, format="multipart")
                self.assertEqual(response.status_code, 201, response.data)
                self.assertEqual(response.data["file_name"], "certificate.pdf")
                self.assertNotIn("file_url", response.data)

                view_url = f"/api/certificates/{response.data['id']}/view/"
                self.client.force_authenticate(student_user)
                certificate_view = self.client.get(view_url)
                self.assertEqual(certificate_view.status_code, 200)
                self.assertEqual(certificate_view["Content-Type"], "application/pdf")
                self.assertIn("inline", certificate_view["Content-Disposition"])
                certificate_view.close()

                self.client.force_authenticate(other_user)
                self.assertEqual(self.client.get(view_url).status_code, 404)

    def test_certificate_upload_rejects_non_pdf_or_image_files(self):
        admin = get_user_model().objects.create_user(
            username="invalid-certificate-admin",
            email="invalid-certificate-admin@example.com",
            password="long-password",
            role="admin",
        )
        student_user = get_user_model().objects.create_user(
            username="invalid-certificate-student",
            email="invalid-certificate-student@example.com",
            password="long-password",
            role="student",
        )
        student = Student.objects.create(user=student_user, student_id="MI000226")
        self.client.force_authenticate(admin)
        response = self.client.post("/api/certificates/", {
            "student": student.pk,
            "course": Course.objects.get(title="Published").pk,
            "certificate_number": "CERT-MI000226",
            "issued_at": "2026-11-28",
            "file": SimpleUploadedFile("certificate.txt", b"not a certificate image", content_type="text/plain"),
        }, format="multipart")
        self.assertEqual(response.status_code, 400)
        self.assertEqual(Certificate.objects.count(), 0)

    def test_registered_accounts_are_student_role_and_unique(self):
        response = self.client.post("/api/auth/register/", {
            "username": "registered",
            "email": "registered@example.com",
            "password": "secure-password-123",
            "first_name": "Registered",
        }, format="json")
        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.data["role"], "student")
        duplicate = self.client.post("/api/auth/register/", {
            "username": "registered",
            "email": "registered@example.com",
            "password": "secure-password-123",
            "first_name": "Again",
        }, format="json")
        self.assertEqual(duplicate.status_code, 400)

    def test_staff_can_update_student_without_changing_email(self):
        from .models import Student
        admin = get_user_model().objects.create_user(username="admin3", email="admin3@example.com", password="long-password", role="admin")
        student_user = get_user_model().objects.create_user(username="student3", email="student3@example.com", password="long-password", role="student")
        student = Student.objects.create(user=student_user, student_id="MI000333")
        self.client.force_authenticate(admin)
        response = self.client.patch(f"/api/students/{student.pk}/", {
            "user": {
                "username": student_user.username,
                "email": student_user.email,
                "first_name": "Updated",
            },
        }, format="json")
        self.assertEqual(response.status_code, 200, response.data)
        student_user.refresh_from_db()
        self.assertEqual(student_user.first_name, "Updated")
