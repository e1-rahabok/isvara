"""Fixtures for the PDF checks of scripts/make-pdfs.py (T-DEPLOY-005d, T-DEPLOY-005f).

  python3 -I ../../qa/test_pdf_checks.py   (from build/website/; needs pillow, reportlab, pdfplumber, pypdfium2)

A fixture PDF with a picture wider than its page must fail the cover check; one that fits must pass;
a PDF with fewer pages or fewer images than its Word file must fail the count check.
"""
import importlib.util, os, tempfile, unittest, zipfile

from PIL import Image
from reportlab.pdfgen import canvas

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('make_pdfs', os.path.join(HERE, '../build/website', 'scripts', 'make-pdfs.py'))
make_pdfs = importlib.util.module_from_spec(spec)
spec.loader.exec_module(make_pdfs)


def pdf_with_picture(path, picture_width, pages=1, pictures=1):
    img = os.path.join(os.path.dirname(path), 'p.png')
    Image.new('RGB', (40, 40), (10, 20, 30)).save(img)
    c = canvas.Canvas(path, pagesize=(595, 842))
    for _ in range(pages):
        for k in range(pictures):
            c.drawImage(img, 0, 100 * k, width=picture_width, height=80)
        c.drawString(72, 700, 'Cover title')
        c.showPage()
    c.save()


def word_file(path, pages, media):
    with zipfile.ZipFile(path, 'w') as z:
        z.writestr('docProps/app.xml', f'<Properties><Pages>{pages}</Pages></Properties>')
        for i in range(media):
            z.writestr(f'word/media/image{i}.png', b'x')


class PdfChecks(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp()

    def test_picture_wider_than_the_page_is_a_clipped_cover(self):
        pdf = os.path.join(self.dir, 'wide.pdf')
        pdf_with_picture(pdf, 700)
        self.assertTrue(make_pdfs.clipped_cover(pdf))

    def test_picture_inside_the_page_passes(self):
        pdf = os.path.join(self.dir, 'fit.pdf')
        pdf_with_picture(pdf, 595)
        self.assertEqual(make_pdfs.clipped_cover(pdf), [])

    def test_page_count_more_than_5_percent_away_fails(self):
        pdf, docx = os.path.join(self.dir, 'a.pdf'), os.path.join(self.dir, 'a.docx')
        pdf_with_picture(pdf, 500, pages=10)
        word_file(docx, pages=11, media=1)   # 9.1% away
        failures, _ = make_pdfs.check_pdf(docx, pdf)
        self.assertTrue(any('page count' in f for f in failures))

    def test_page_count_within_5_percent_passes(self):
        pdf, docx = os.path.join(self.dir, 'b.pdf'), os.path.join(self.dir, 'b.docx')
        pdf_with_picture(pdf, 500, pages=20)
        word_file(docx, pages=21, media=1)   # 4.8% away
        failures, _ = make_pdfs.check_pdf(docx, pdf)
        self.assertEqual(failures, [])

    def test_fewer_images_than_media_files_fails(self):
        pdf, docx = os.path.join(self.dir, 'c.pdf'), os.path.join(self.dir, 'c.docx')
        pdf_with_picture(pdf, 500, pages=10)   # 10 image placements
        word_file(docx, pages=10, media=11)
        failures, _ = make_pdfs.check_pdf(docx, pdf)
        self.assertTrue(any('images' in f for f in failures))


if __name__ == '__main__':
    unittest.main()
