from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import (
    Admission, Announcement, Assessment, Attendance, Batch, Certificate,
    ClassSession, ContactInquiry, Course, GalleryItem, Payment, Student, Testimonial, Trainer, User,
)

class InstituteUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("Institute access", {"fields": ("role", "phone")}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ("Institute access", {"fields": ("role", "phone")}),
    )
    list_display = UserAdmin.list_display + ("role",)


admin.site.register(User, InstituteUserAdmin)
for model in [
    Course, Trainer, Student, Admission, Batch, ClassSession, Attendance,
    Payment, Assessment, Certificate, Announcement, GalleryItem, ContactInquiry, Testimonial,
]:
    admin.site.register(model)
