from rest_framework import serializers

from jobs.serializers import JobSerializer


class MatchSerializer(serializers.Serializer):
    job = JobSerializer()
    score = serializers.IntegerField()
    semantic_similarity = serializers.FloatField()
    matched_skills = serializers.ListField(child=serializers.CharField())
    missing_skills = serializers.ListField(child=serializers.CharField())
    explanation = serializers.CharField()
    search_mode = serializers.CharField()
