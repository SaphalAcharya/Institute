from django.db.models import Sum
from django.http import FileResponse
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action, api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import (
    Admission, Announcement, Assessment, Attendance, Batch, Certificate, CourseNote,
    ClassSession, ContactInquiry, Course, GalleryItem, Payment, Student, Trainer, User,
    Testimonial,
)
from .permissions import (
    AdminOnly,
    CourseNotePermission,
    PublicReadStaffWrite,
    PublicSubmissionOrStaffWrite,
    StaffCanManageAdminReadOnly,
    StaffOnly,
)
from .serializers import (
    AdmissionSerializer, AnnouncementSerializer, AssessmentSerializer, AttendanceSerializer,
    BatchSerializer, CertificateSerializer, ClassSessionSerializer, ContactInquirySerializer,
    CourseNoteSerializer, CourseSerializer, GalleryItemSerializer, PaymentSerializer, RegistrationSerializer,
    StaffAccountSerializer, StudentSerializer, TestimonialSerializer, TrainerSerializer, UserSerializer,
)


class CourseViewSet(viewsets.ModelViewSet):
    serializer_class = CourseSerializer
    permission_classes = [PublicReadStaffWrite]

    def get_queryset(self):
        queryset = Course.objects.select_related("trainer")
        if self.request.user.is_authenticated and self.request.user.role in ("admin", "staff"):
            return queryset
        return queryset.filter(status=Course.Status.PUBLISHED)


class CourseNoteViewSet(viewsets.ModelViewSet):
    serializer_class = CourseNoteSerializer
    permission_classes = [CourseNotePermission]
    queryset = CourseNote.objects.select_related("course", "uploaded_by")

    def get_queryset(self):
        user = self.request.user
        queryset = self.queryset
        if user.role == "admin":
            return queryset
        if user.role == "student":
            return queryset.filter(course__students__user=user).distinct()
        return queryset.filter(course__trainer__user=user)

    def get_parsers(self):
        from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
        return [JSONParser(), FormParser(), MultiPartParser()]

    def perform_create(self, serializer):
        course = serializer.validated_data["course"]
        user = self.request.user
        if user.role != "admin" and course.trainer_id != user.trainer_profile.pk:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You can only upload notes for your assigned courses.")
        serializer.save(uploaded_by=user)

    @action(detail=False, methods=["get"], url_path="eligible-courses")
    def eligible_courses(self, request):
        if request.user.role == "admin":
            courses = Course.objects.all()
        elif request.user.role == "staff" and hasattr(request.user, "trainer_profile"):
            courses = Course.objects.filter(trainer=request.user.trainer_profile)
        else:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("Only trainers can access note upload options.")
        return Response(CourseSerializer(courses, many=True).data)

    @action(detail=True, methods=["get"])
    def view(self, request, pk=None):
        note = self.get_object()
        return FileResponse(
            note.file.open("rb"),
            as_attachment=False,
            filename=note.file.name.rsplit("/", 1)[-1],
            content_type="application/pdf",
        )


class TrainerViewSet(viewsets.ModelViewSet):
    queryset = Trainer.objects.all()
    serializer_class = TrainerSerializer
    permission_classes = [PublicReadStaffWrite]

    def get_queryset(self):
        queryset = super().get_queryset()
        return queryset if self.request.user.is_authenticated and self.request.user.role in ("admin", "staff") else queryset.filter(active=True)


class GalleryViewSet(viewsets.ModelViewSet):
    queryset = GalleryItem.objects.all()
    serializer_class = GalleryItemSerializer
    permission_classes = [PublicReadStaffWrite]

    def get_queryset(self):
        queryset = super().get_queryset()
        return queryset if self.request.user.is_authenticated and self.request.user.role in ("admin", "staff") else queryset.filter(published=True)


class TestimonialViewSet(viewsets.ModelViewSet):
    queryset = Testimonial.objects.all()
    serializer_class = TestimonialSerializer
    permission_classes = [PublicReadStaffWrite]

    def get_queryset(self):
        queryset = super().get_queryset()
        return queryset if self.request.user.is_authenticated and self.request.user.role in ("admin", "staff") else queryset.filter(published=True)


class AnnouncementViewSet(viewsets.ModelViewSet):
    queryset = Announcement.objects.all()
    serializer_class = AnnouncementSerializer
    permission_classes = [PublicReadStaffWrite]

    def get_queryset(self):
        queryset = super().get_queryset()
        return queryset if self.request.user.is_authenticated and self.request.user.role in ("admin", "staff") else queryset.filter(published=True, audience="all")


class AdmissionViewSet(viewsets.ModelViewSet):
    queryset = Admission.objects.select_related("course")
    serializer_class = AdmissionSerializer
    permission_classes = [PublicSubmissionOrStaffWrite]

    def get_parsers(self):
        from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
        return [JSONParser(), FormParser(), MultiPartParser()]

    def get_queryset(self):
        if self.request.user.is_authenticated and self.request.user.role in ("admin", "staff"):
            return self.queryset
        return self.queryset.none()

    def perform_update(self, serializer):
        instance = serializer.save()
        if instance.status != Admission.Status.PENDING:
            instance.reviewed_at = timezone.now()
            instance.save(update_fields=["reviewed_at"])

    @action(detail=True, methods=["get"], permission_classes=[StaffOnly])
    def document_download(self, request, pk=None):
        admission = self.get_object()
        if not admission.document:
            from rest_framework.exceptions import NotFound
            raise NotFound("This admission has no uploaded document.")
        return FileResponse(
            admission.document.open("rb"),
            as_attachment=True,
            filename=admission.document.name.rsplit("/", 1)[-1],
        )


class ContactInquiryViewSet(viewsets.ModelViewSet):
    queryset = ContactInquiry.objects.all()
    serializer_class = ContactInquirySerializer
    permission_classes = [PublicSubmissionOrStaffWrite]

    def get_queryset(self):
        if self.request.user.is_authenticated and self.request.user.role in ("admin", "staff"):
            return self.queryset
        return self.queryset.none()


class ManagedModelViewSet(viewsets.ModelViewSet):
    permission_classes = [StaffCanManageAdminReadOnly]


class StudentViewSet(ManagedModelViewSet):
    queryset = Student.objects.select_related("user").prefetch_related("courses")
    serializer_class = StudentSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.role == "student":
            return queryset.filter(user=self.request.user)
        return queryset


class BatchViewSet(ManagedModelViewSet):
    queryset = Batch.objects.select_related("course", "trainer").prefetch_related("students")
    serializer_class = BatchSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.role == "student":
            return queryset.filter(students__user=self.request.user).distinct()
        return queryset


class ClassSessionViewSet(ManagedModelViewSet):
    queryset = ClassSession.objects.select_related("batch")
    serializer_class = ClassSessionSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        if self.request.user.role == "student":
            return queryset.filter(batch__students__user=self.request.user).distinct()
        return queryset


class AttendanceViewSet(ManagedModelViewSet):
    queryset = Attendance.objects.select_related("student__user", "session")
    serializer_class = AttendanceSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        return queryset.filter(student__user=self.request.user) if self.request.user.role == "student" else queryset


class PaymentViewSet(ManagedModelViewSet):
    queryset = Payment.objects.select_related("student__user", "course")
    serializer_class = PaymentSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        return queryset.filter(student__user=self.request.user) if self.request.user.role == "student" else queryset


class AssessmentViewSet(ManagedModelViewSet):
    queryset = Assessment.objects.select_related("student__user", "course")
    serializer_class = AssessmentSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        return queryset.filter(student__user=self.request.user) if self.request.user.role == "student" else queryset


class CertificateViewSet(ManagedModelViewSet):
    queryset = Certificate.objects.select_related("student__user", "course")
    serializer_class = CertificateSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        return queryset.filter(student__user=self.request.user) if self.request.user.role == "student" else queryset

    def get_parsers(self):
        from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
        return [JSONParser(), FormParser(), MultiPartParser()]

    @action(detail=True, methods=["get"])
    def view(self, request, pk=None):
        certificate = self.get_object()
        if not certificate.file:
            from rest_framework.exceptions import NotFound
            raise NotFound("This certificate has no uploaded file.")
        import mimetypes
        content_type = mimetypes.guess_type(certificate.file.name)[0] or "application/octet-stream"
        return FileResponse(
            certificate.file.open("rb"),
            as_attachment=False,
            filename=certificate.file.name.rsplit("/", 1)[-1],
            content_type=content_type,
        )


class StaffAccountViewSet(viewsets.ModelViewSet):
    queryset = User.objects.filter(role__in=(User.Role.ADMIN, User.Role.STAFF)).order_by("username")
    serializer_class = StaffAccountSerializer
    permission_classes = [permissions.IsAuthenticated]

    permission_classes = [AdminOnly]

    def perform_destroy(self, instance):
        if instance.is_superuser or instance.pk == self.request.user.pk:
            from rest_framework.exceptions import ValidationError
            raise ValidationError("You cannot delete your own account or a superuser account.")
        instance.delete()


class DashboardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if request.user.role == "student":
            student = Student.objects.filter(user=request.user).first()
            if not student:
                return Response({"detail": "Student profile not found."}, status=status.HTTP_404_NOT_FOUND)
            return Response({
                "role": "student",
                "courses": student.courses.count(),
                "attendance_rate": round(
                    Attendance.objects.filter(student=student, status=Attendance.Status.PRESENT).count()
                    * 100 / Attendance.objects.filter(student=student).count()
                ) if Attendance.objects.filter(student=student).exists() else 0,
                "attendance_records": Attendance.objects.filter(student=student).count(),
                "payments_pending": Payment.objects.filter(student=student, status="pending").aggregate(total=Sum("amount"))["total"] or 0,
                "assessments": Assessment.objects.filter(student=student).count(),
                "certificates": Certificate.objects.filter(student=student).count(),
            })
        if request.user.role not in ("admin", "staff"):
            return Response({"detail": "Not authorized."}, status=status.HTTP_403_FORBIDDEN)
        return Response({
            "role": request.user.role,
            "students": Student.objects.count(),
            "courses": Course.objects.filter(status=Course.Status.PUBLISHED).count(),
            "trainers": Trainer.objects.count(),
            "admissions": Admission.objects.filter(status="pending").count(),
            "revenue": Payment.objects.filter(status="paid").aggregate(total=Sum("amount"))["total"] or 0,
            "pending_payments": Payment.objects.filter(status="pending").aggregate(total=Sum("amount"))["total"] or 0,
            "attendance_records": Attendance.objects.count(),
            "upcoming_sessions": ClassSession.objects.filter(starts_at__gte=timezone.now()).count(),
        })


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegistrationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([permissions.AllowAny])
def health(request):
    return Response({"status": "ok", "service": "Mirror Institute API"})
