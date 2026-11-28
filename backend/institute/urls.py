from rest_framework.routers import DefaultRouter
from django.urls import include, path
from .views import (
    AdmissionViewSet, AnnouncementViewSet, AssessmentViewSet, AttendanceViewSet,
    BatchViewSet, CertificateViewSet, ClassSessionViewSet, ContactInquiryViewSet,
    CourseNoteViewSet, CourseViewSet, DashboardView, GalleryViewSet, MeView, PaymentViewSet,
    RegisterView, StaffAccountViewSet, StudentViewSet, TestimonialViewSet, TrainerViewSet, health,
)

router = DefaultRouter()
router.register("courses", CourseViewSet, basename="course")
router.register("course-notes", CourseNoteViewSet, basename="course-note")
router.register("trainers", TrainerViewSet)
router.register("gallery", GalleryViewSet)
router.register("testimonials", TestimonialViewSet)
router.register("announcements", AnnouncementViewSet)
router.register("admissions", AdmissionViewSet)
router.register("inquiries", ContactInquiryViewSet)
router.register("students", StudentViewSet)
router.register("staff", StaffAccountViewSet)
router.register("batches", BatchViewSet)
router.register("sessions", ClassSessionViewSet)
router.register("attendance", AttendanceViewSet)
router.register("payments", PaymentViewSet)
router.register("assessments", AssessmentViewSet)
router.register("certificates", CertificateViewSet)

urlpatterns = [
    path("health/", health),
    path("auth/register/", RegisterView.as_view()),
    path("auth/me/", MeView.as_view()),
    path("dashboard/", DashboardView.as_view()),
    path("", include(router.urls)),
]
