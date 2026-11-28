from rest_framework.permissions import BasePermission, SAFE_METHODS


class StaffCanManageAdminReadOnly(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return request.user and request.user.is_authenticated
        return request.user and request.user.is_authenticated and request.user.role in ("admin", "staff")


class PublicReadStaffWrite(BasePermission):
    def has_permission(self, request, view):
        if request.method in SAFE_METHODS:
            return True
        return request.user and request.user.is_authenticated and request.user.role in ("admin", "staff")


class PublicSubmissionOrStaffWrite(PublicReadStaffWrite):
    def has_permission(self, request, view):
        if request.method == "POST":
            return True
        return super().has_permission(request, view)


class AdminOnly(BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role == "admin"


class StaffOnly(BasePermission):
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated and request.user.role in ("admin", "staff")


class CourseNotePermission(BasePermission):
    message = "A trainer profile linked to your staff account is required to manage course notes."

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.role == "admin":
            return True
        if request.method in SAFE_METHODS and user.role == "student":
            return True
        return user.role == "staff" and hasattr(user, "trainer_profile")

    def has_object_permission(self, request, view, obj):
        user = request.user
        if user.role == "admin":
            return True
        if user.role == "student":
            return request.method in SAFE_METHODS and obj.course.students.filter(user=user).exists()
        return (
            user.role == "staff"
            and hasattr(user, "trainer_profile")
            and obj.course.trainer_id == user.trainer_profile.pk
        )
