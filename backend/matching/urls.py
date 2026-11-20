from django.urls import path

from .views import RecentSearchesView, RecommendationsView, SearchView

urlpatterns = [
    path("recommendations/", RecommendationsView.as_view(), name="recommendations"),
    path("search/", SearchView.as_view(), name="semantic-search"),
    path("recent-searches/", RecentSearchesView.as_view(), name="recent-searches"),
]
