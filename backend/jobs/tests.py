from rest_framework.test import APITestCase

from .models import Job


class JobBrowseFilterTests(APITestCase):
    def test_filters_apply_when_query_is_empty(self):
        matching = Job.objects.create(
            title="Remote developer",
            company="Example",
            description="Build software",
            location="Remote",
            experience_level="entry",
            employment_type="full_time",
        )
        Job.objects.create(
            title="Senior remote developer",
            company="Example",
            description="Build software",
            location="Remote",
            experience_level="senior",
            employment_type="full_time",
        )
        Job.objects.create(
            title="Entry contract developer",
            company="Example",
            description="Build software",
            location="Remote",
            experience_level="entry",
            employment_type="contract",
        )

        response = self.client.get(
            "/api/jobs/?q=&location=Remote&experience_level=entry&employment_type=full_time"
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual([job["id"] for job in response.data["results"]], [matching.id])