"""Checks against the same parser and signature database used by the worker."""
import subprocess
import tempfile
import unittest
from pathlib import Path
from zipfile import ZipFile
from scan import inspect, PDF, DOCX


class FileValidation(unittest.TestCase):
    def test_content(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "sample"
            subprocess.run(["qpdf", "--empty", str(path)], check=True)
            self.assertEqual(inspect(path, True), PDF)
            path.write_bytes(b"%PDF-1.7\ninvalid")
            self.assertIsNone(inspect(path, True))
            with ZipFile(path, "w") as archive:
                archive.writestr("[Content_Types].xml", '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>')
                archive.writestr("_rels/.rels", '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
                archive.writestr("word/document.xml", '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"/>')
            self.assertEqual(inspect(path, False), DOCX)
            self.assertIsNone(inspect(path, True))


if __name__ == "__main__":
    unittest.main()
