from django.urls import path

from .views import JobDetailView, JobListCreateView, JobSearchView

urlpatterns = [
    path("", JobListCreateView.as_view(), name="job-list"),
    path("search/", JobSearchView.as_view(), name="job-search"),
    path("<int:pk>/", JobDetailView.as_view(), name="job-detail"),
]
