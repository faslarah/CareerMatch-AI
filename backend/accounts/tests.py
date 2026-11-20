from rest_framework.test import APITestCase


class AccountFlowTests(APITestCase):
    def test_registration_creates_hashed_password_and_profile(self):
        response = self.client.post(
            "/api/accounts/register/",
            {
                "username": "career-candidate",
                "email": "candidate@example.com",
                "password": "N0t-common-passphrase!",
                "first_name": "Casey",
            },
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        from django.contrib.auth import get_user_model

        user = get_user_model().objects.get(username="career-candidate")
        self.assertNotEqual(user.password, "N0t-common-passphrase!")
        self.assertTrue(user.check_password("N0t-common-passphrase!"))
        self.assertTrue(hasattr(user, "profile"))

    def test_staff_job_creation_is_protected(self):
        from django.contrib.auth import get_user_model

        user = get_user_model().objects.create_user(
            username="candidate", password="N0t-common-passphrase!"
        )
        self.client.force_authenticate(user=user)
        response = self.client.post(
            "/api/jobs/",
            {
                "title": "Developer",
                "company": "Example",
                "description": "Build software",
                "required_skills": ["Python"],
                "experience_level": "entry",
                "employment_type": "full_time",
            },
            format="json",
        )
        self.assertEqual(response.status_code, 403)
