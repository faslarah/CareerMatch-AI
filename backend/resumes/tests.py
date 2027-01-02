from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import Mock, patch

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import SimpleTestCase
from django.test import override_settings
from rest_framework.exceptions import ValidationError
from rest_framework.test import APITestCase

from .services import analyze_pdf
from .models import Resume


class ResumeAnalysisTests(SimpleTestCase):
    def test_rejects_non_pdf_data(self):
        from django.core.files.uploadedfile import SimpleUploadedFile

        with self.assertRaises(ValidationError):
            analyze_pdf(SimpleUploadedFile("resume.pdf", b"not a pdf"))

    @patch("resumes.services.PdfReader")
    def test_skill_extraction_uses_word_boundaries(self, pdf_reader):
        from django.core.files.uploadedfile import SimpleUploadedFile

        page = Mock()
        page.extract_text.return_value = "Experience shows good Python and C++ skills."
        pdf_reader.return_value.pages = [page]

        _, skills, _, _ = analyze_pdf(SimpleUploadedFile("resume.pdf", b"%PDF-1.4 test"))

        self.assertIn("python", skills)
        self.assertIn("c++", skills)
        self.assertNotIn("c", skills)
        self.assertNotIn("go", skills)


class ResumeDeletionTests(APITestCase):
    def test_deleting_resume_removes_record_and_uploaded_file(self):
        with TemporaryDirectory() as media_root, override_settings(MEDIA_ROOT=media_root):
            user = get_user_model().objects.create_user(
                username="resume-owner", password="N0t-common-passphrase!"
            )
            resume = Resume.objects.create(
                user=user,
                original_name="resume.pdf",
                file=SimpleUploadedFile("resume.pdf", b"%PDF-1.4 test"),
            )
            stored_path = Path(media_root) / resume.file.name
            self.assertTrue(stored_path.exists())
            self.client.force_authenticate(user=user)

            response = self.client.delete(f"/api/resumes/{resume.id}/")

            self.assertEqual(response.status_code, 204)
            self.assertFalse(stored_path.exists())
            self.assertFalse(Resume.objects.filter(pk=resume.id).exists())
