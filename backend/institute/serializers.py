from django.contrib.auth import get_user_model
from django.core.validators import FileExtensionValidator
from django.db import transaction
from django.utils import timezone
from rest_framework import serializers
from .models import (
    Admission, Announcement, Assessment, Attendance, Batch, Certificate, CourseNote,
    ClassSession, ContactInquiry, Course, GalleryItem, Payment, Student, Testimonial, Trainer,
)

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, min_length=8)
    username = serializers.CharField(validators=[])
    email = serializers.EmailField(validators=[])

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "role", "phone", "password"]
        read_only_fields = ["id", "role"]


class CourseSerializer(serializers.ModelSerializer):
    trainer_name = serializers.CharField(source="trainer.name", read_only=True)

    class Meta:
        model = Course
        fields = "__all__"


class CourseNoteSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source="course.title", read_only=True)
    uploaded_by_name = serializers.CharField(source="uploaded_by.get_full_name", read_only=True)
    file = serializers.FileField(
        write_only=True,
        required=False,
        validators=[FileExtensionValidator(allowed_extensions=["pdf"])],
    )
    file_name = serializers.SerializerMethodField()

    class Meta:
        model = CourseNote
        fields = [
            "id", "course", "course_title", "title", "description",
            "file", "file_name", "uploaded_by", "uploaded_by_name", "created_at",
        ]
        read_only_fields = ["uploaded_by", "created_at"]

    def get_file_name(self, obj):
        return obj.file.name.rsplit("/", 1)[-1] if obj.file else ""

    def validate_file(self, file):
        if file.size > 20 * 1024 * 1024:
            raise serializers.ValidationError("Notes must be 20 MB or smaller.")
        return file

    def validate(self, attrs):
        if not self.instance and not attrs.get("file"):
            raise serializers.ValidationError({"file": "A PDF notes file is required."})
        return attrs


class TrainerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Trainer
        fields = "__all__"

    def validate_user(self, user):
        request = self.context.get("request")
        if request and request.user.role != User.Role.ADMIN:
            raise serializers.ValidationError("Only administrators can link staff accounts to trainer profiles.")
        if user and user.role not in (User.Role.ADMIN, User.Role.STAFF):
            raise serializers.ValidationError("A trainer profile must be linked to a staff account.")
        return user


class StudentSerializer(serializers.ModelSerializer):
    user = UserSerializer()
    user_name = serializers.CharField(source="user.get_full_name", read_only=True)
    user_email = serializers.EmailField(source="user.email", read_only=True)
    courses_detail = CourseSerializer(source="courses", many=True, read_only=True)

    class Meta:
        model = Student
        fields = ["id", "user", "user_name", "user_email", "student_id", "date_of_birth", "address", "emergency_contact", "joined_at", "courses", "courses_detail"]
        read_only_fields = ["joined_at"]

    def validate(self, attrs):
        user_data = attrs.get("user", {})
        current_user_id = self.instance.user_id if self.instance else None
        for field in ("username", "email"):
            value = user_data.get(field)
            if value and User.objects.filter(**{field: value}).exclude(pk=current_user_id).exists():
                raise serializers.ValidationError({"user": {field: "This value is already in use."}})
        return attrs

    def create(self, validated_data):
        user_data = validated_data.pop("user")
        password = user_data.pop("password", None)
        courses = validated_data.pop("courses", [])
        if not password:
            raise serializers.ValidationError({"user": {"password": "An initial password is required."}})
        with transaction.atomic():
            user = User.objects.create_user(**user_data, password=password, role=User.Role.STUDENT)
            student = Student.objects.create(user=user, **validated_data)
            student.courses.set(courses)
        return student

    def update(self, instance, validated_data):
        user_data = validated_data.pop("user", {})
        password = user_data.pop("password", None)
        for field, value in user_data.items():
            setattr(instance.user, field, value)
        if password:
            instance.user.set_password(password)
        instance.user.save()
        return super().update(instance, validated_data)


class AdmissionSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source="course.title", read_only=True)
    document = serializers.FileField(
        required=False,
        allow_null=True,
        write_only=True,
        validators=[FileExtensionValidator(allowed_extensions=["pdf", "jpg", "jpeg", "png"])],
    )
    document_available = serializers.BooleanField(read_only=True)

    class Meta:
        model = Admission
        fields = [
            "id", "name", "email", "phone", "date_of_birth", "address",
            "emergency_contact", "course", "course_title", "message", "document",
            "document_available", "status", "submitted_at", "reviewed_at",
        ]
        read_only_fields = ["submitted_at", "reviewed_at"]

    def validate_document(self, document):
        if document and document.size > 5 * 1024 * 1024:
            raise serializers.ValidationError("The document must be 5 MB or smaller.")
        return document


class BatchSerializer(serializers.ModelSerializer):
    course_title = serializers.CharField(source="course.title", read_only=True)
    trainer_name = serializers.CharField(source="trainer.name", read_only=True)

    class Meta:
        model = Batch
        fields = "__all__"


class ClassSessionSerializer(serializers.ModelSerializer):
    batch_name = serializers.CharField(source="batch.name", read_only=True)

    class Meta:
        model = ClassSession
        fields = "__all__"


class AttendanceSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.user.get_full_name", read_only=True)
    session_title = serializers.CharField(source="session.title", read_only=True)

    class Meta:
        model = Attendance
        fields = "__all__"


class PaymentSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.user.get_full_name", read_only=True)
    course_title = serializers.CharField(source="course.title", read_only=True)

    class Meta:
        model = Payment
        fields = "__all__"
        read_only_fields = ["paid_at", "created_at"]

    def create(self, validated_data):
        if validated_data.get("status") == Payment.Status.PAID:
            validated_data["paid_at"] = timezone.now()
        return super().create(validated_data)

    def update(self, instance, validated_data):
        next_status = validated_data.get("status", instance.status)
        if next_status == Payment.Status.PAID and instance.status != Payment.Status.PAID:
            validated_data["paid_at"] = timezone.now()
        elif next_status != Payment.Status.PAID:
            validated_data["paid_at"] = None
        return super().update(instance, validated_data)


class AssessmentSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.user.get_full_name", read_only=True)
    course_title = serializers.CharField(source="course.title", read_only=True)

    class Meta:
        model = Assessment
        fields = "__all__"


class CertificateSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source="student.user.get_full_name", read_only=True)
    course_title = serializers.CharField(source="course.title", read_only=True)
    file = serializers.FileField(
        write_only=True,
        required=False,
        validators=[FileExtensionValidator(allowed_extensions=["pdf", "jpg", "jpeg", "png"])],
    )
    file_name = serializers.SerializerMethodField()

    class Meta:
        model = Certificate
        fields = [
            "id", "student", "student_name", "course", "course_title",
            "certificate_number", "issued_at", "file", "file_name",
        ]

    def get_file_name(self, obj):
        return obj.file.name.rsplit("/", 1)[-1] if obj.file else ""

    def validate_file(self, file):
        if file.size > 10 * 1024 * 1024:
            raise serializers.ValidationError("Certificate files must be 10 MB or smaller.")
        return file

    def validate(self, attrs):
        if not self.instance and not attrs.get("file"):
            raise serializers.ValidationError({"file": "Upload a PDF or image of the certificate."})
        return attrs


class AnnouncementSerializer(serializers.ModelSerializer):
    class Meta:
        model = Announcement
        fields = "__all__"
        read_only_fields = ["created_at"]


class GalleryItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = GalleryItem
        fields = "__all__"
        read_only_fields = ["created_at"]


class TestimonialSerializer(serializers.ModelSerializer):
    class Meta:
        model = Testimonial
        fields = "__all__"
        read_only_fields = ["created_at"]


class ContactInquirySerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactInquiry
        fields = "__all__"
        read_only_fields = ["created_at", "resolved"]


class RegistrationSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    first_name = serializers.CharField(max_length=150)
    last_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    phone = serializers.CharField(max_length=30, required=False, allow_blank=True)

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("This username is already in use.")
        return value

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("This email address is already registered.")
        return value

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data, role=User.Role.STUDENT)
        Student.objects.create(user=user, student_id=f"MI{user.pk:06d}")
        return user


class StaffAccountSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False, min_length=8)

    class Meta:
        model = User
        fields = ["id", "username", "email", "first_name", "last_name", "phone", "role", "password", "is_active"]
        read_only_fields = ["id"]

    def validate_role(self, value):
        if value not in (User.Role.ADMIN, User.Role.STAFF):
            raise serializers.ValidationError("Staff accounts must use the admin or staff role.")
        return value

    def create(self, validated_data):
        password = validated_data.pop("password", None)
        if not password:
            raise serializers.ValidationError({"password": "An initial password is required."})
        return User.objects.create_user(**validated_data, password=password)

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)
        for field, value in validated_data.items():
            setattr(instance, field, value)
        if password:
            instance.set_password(password)
        instance.save()
        return instance
