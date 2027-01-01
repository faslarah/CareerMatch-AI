from django.urls import path

from .views import JobDetailView, JobListCreateView, JobSearchView, SavedJobListView, SavedJobToggleView

urlpatterns = [
    path("", JobListCreateView.as_view(), name="job-list"),
    path("search/", JobSearchView.as_view(), name="job-search"),
    path("saved/", SavedJobListView.as_view(), name="saved-job-list"),
    path("<int:pk>/", JobDetailView.as_view(), name="job-detail"),
    path("<int:pk>/save/", SavedJobToggleView.as_view(), name="saved-job-toggle"),
]
