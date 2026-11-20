from django.test import SimpleTestCase
from rest_framework.exceptions import ValidationError

from .services import analyze_pdf


class ResumeAnalysisTests(SimpleTestCase):
    def test_rejects_non_pdf_data(self):
        from django.core.files.uploadedfile import SimpleUploadedFile

        with self.assertRaises(ValidationError):
            analyze_pdf(SimpleUploadedFile("resume.pdf", b"not a pdf"))
