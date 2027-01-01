from django.urls import path

from .views import JobMatchView, RecentSearchesView, RecommendationsView, SearchView

urlpatterns = [
    path("recommendations/", RecommendationsView.as_view(), name="recommendations"),
    path("jobs/<int:pk>/match/", JobMatchView.as_view(), name="job-match"),
    path("search/", SearchView.as_view(), name="semantic-search"),
    path("recent-searches/", RecentSearchesView.as_view(), name="recent-searches"),
]
