# Convert the five Word books to PDF with LibreOffice (headless) and check each PDF against its Word file.
# R-DEPLOY-005 in spec/requirements/deployment.md; the author supplies no PDF file.
#
#   python3 scripts/make-pdfs.py [--only part-3] [--books Books] [--check-only]
#
# Reads  Books/<name>.docx  (the copy the author gave; never edited), writes Books/<name>.pdf and
# Books/pdf-report.md (the layout losses for the author, with pages). Exits 1 when a check fails:
#   - page count more than 5% away from <Pages> in the Word file's docProps/app.xml (T-DEPLOY-005d);
#   - fewer images in the PDF than media files in the Word file's word/media (T-DEPLOY-005d);
#   - a box on page 1 outside the page: an image or a line of text (T-DEPLOY-005f).
# Needs: soffice (LibreOffice), pypdfium2, pdfplumber (pip install pypdfium2 pdfplumber).
import argparse, os, re, shutil, subprocess, sys, tempfile, zipfile

BOOKS = {
    'exec-summary': 'Executive Summary',
    'part-1': 'PART 1 - Concepts',
    'part-2': 'PART 2 - Consumption',
    'part-3': 'PART 3 - Counters',
    'part-4': 'PART 4 - Miscellaneous',
}
PAGE_TOLERANCE = 0.05   # share of the Word file's page count
EDGE_TOLERANCE = 0.5    # points a box may stick out before it counts as clipped


def word_facts(docx):
    """Pages recorded in the Word file and the number of media files inside it."""
    with zipfile.ZipFile(docx) as z:
        app = z.read('docProps/app.xml').decode('utf-8', 'replace')
        pages = int(re.search(r'<Pages>(\d+)</Pages>', app).group(1))
        media = [n for n in z.namelist() if n.startswith('word/media/')]
    return pages, len(media)


def pdf_counts(pdf):
    """Page count and the number of image placements in the PDF."""
    import pypdfium2 as pdfium
    import pypdfium2.raw as raw
    doc = pdfium.PdfDocument(pdf)
    images = 0
    for page in doc:
        images += sum(1 for _ in page.get_objects(filter=[raw.FPDF_PAGEOBJ_IMAGE]))
    pages = len(doc)
    doc.close()
    return pages, images


def boxes_outside_page(page):
    """Images and characters of a pdfplumber page whose box leaves the page's box."""
    w, h = float(page.width), float(page.height)
    out = []
    for kind, items in (('image', page.images), ('text', page.chars)):
        for it in items:
            x0, x1, top, bottom = float(it['x0']), float(it['x1']), float(it['top']), float(it['bottom'])
            if x0 < -EDGE_TOLERANCE or top < -EDGE_TOLERANCE or x1 > w + EDGE_TOLERANCE or bottom > h + EDGE_TOLERANCE:
                out.append((kind, round(x0), round(top), round(x1), round(bottom)))
    return out


def clipped_cover(pdf):
    """T-DEPLOY-005f: the boxes on page 1 that stick out of the page (empty list = fine)."""
    import pdfplumber
    with pdfplumber.open(pdf) as doc:
        return boxes_outside_page(doc.pages[0])


def check_pdf(docx, pdf):
    """Return a list of failures (empty = pass) and a dict of facts."""
    word_pages, word_media = word_facts(docx)
    pdf_pages, pdf_images = pdf_counts(pdf)
    failures = []
    drift = abs(pdf_pages - word_pages) / word_pages
    if drift > PAGE_TOLERANCE:
        failures.append(f'page count {pdf_pages} is {drift:.1%} away from the Word file\'s {word_pages} (limit {PAGE_TOLERANCE:.0%})')
    if pdf_images < word_media:
        failures.append(f'{pdf_images} images in the PDF, {word_media} media files in the Word file')
    clipped = clipped_cover(pdf)
    if clipped:
        failures.append(f'cover clipped: {len(clipped)} box(es) outside page 1, first {clipped[0]}')
    return failures, dict(word_pages=word_pages, pdf_pages=pdf_pages, word_media=word_media, pdf_images=pdf_images)


def pages_with_clipping(pdf, limit=40):
    """Pages after the cover where an image or a line of text leaves the page (a layout loss to report)."""
    import pdfplumber
    found = []
    with pdfplumber.open(pdf) as doc:
        for i, page in enumerate(doc.pages, start=1):
            if i == 1:
                continue
            bad = boxes_outside_page(page)
            if bad:
                found.append((i, bad[0]))
                if len(found) >= limit:
                    break
    return found


def fonts_used(docx):
    """Font names the Word file asks for in its styles and body."""
    names = set()
    with zipfile.ZipFile(docx) as z:
        for part in ('word/document.xml', 'word/styles.xml'):
            names |= set(re.findall(r'w:ascii="([^"]+)"', z.read(part).decode('utf-8', 'replace')))
    return {n for n in names if not n.startswith('+')}


def font_match(name):
    r = subprocess.run(['fc-match', name, '-f', '%{family}'], capture_output=True, text=True)
    return r.stdout.split(',')[0].strip()


PAGE_EMU = (7560310, 10692003)  # A4 in EMU (595.3 x 841.9 points)


def fill_cover(xml):
    """Make the cover picture exactly the page: a conversion setting, applied to a copy only.

    The cover is a full-page picture, anchored to the column and 35 points left of it (behind the text).
    The book mirrors its margins with a 50-point gutter: in Word the cover is a left-hand page, so the
    column starts at the page edge and the picture fits, 4 points over on the right (it is 598 points
    wide); LibreOffice puts the gutter on the cover's left, and the picture ends 55 points past the right
    edge (the clipped cover of T-DEPLOY-005f). Anchoring it to the page, at 0, 0, and giving it the
    page's size shows the same cover on both.
    """
    pat = re.compile(r'(<wp:anchor\b[^>]*behindDoc="1"[^>]*>)(.*?)(</wp:anchor>)', re.S)
    for m in pat.finditer(xml):
        body = m.group(2)
        ext = re.search(r'<wp:extent cx="(\d+)" cy="(\d+)"/>', body)
        if '<wp:positionH relativeFrom="column">' in body and ext and int(ext.group(1)) > 7000000 and int(ext.group(2)) > 10000000:
            body = re.sub(r'<wp:positionH relativeFrom="column">.*?</wp:positionH>',
                          '<wp:positionH relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionH>', body, flags=re.S)
            body = re.sub(r'<wp:positionV relativeFrom="paragraph">.*?</wp:positionV>',
                          '<wp:positionV relativeFrom="page"><wp:posOffset>0</wp:posOffset></wp:positionV>', body, flags=re.S)
            body = body.replace(ext.group(0), f'<wp:extent cx="{PAGE_EMU[0]}" cy="{PAGE_EMU[1]}"/>', 1)
            body = re.sub(r'<a:ext cx="\d+" cy="\d+"/>', f'<a:ext cx="{PAGE_EMU[0]}" cy="{PAGE_EMU[1]}"/>', body, count=1)
            return xml[:m.start(2)] + body + xml[m.end(2):]
    return xml


TEXT_WIDTH_TWIPS = 11906 - 720 - 720 - 1008   # A4 less both margins and the gutter


def fit_header_tabs(xml):
    """Pull the tab stops of a header or footer back inside the text area.

    The footers right-align "Page n" at 10348 twips, the text width without the gutter. With the book's
    50-point gutter the text area is 9458 twips wide, so on a page whose gutter is on the left the page
    number ends 8 points past the page edge and is cut off. Stops past the text area move to its edge.
    """
    xml = re.sub(r'<w:tab w:val="right" w:pos="(\d+)"/>',
                 lambda m: f'<w:tab w:val="right" w:pos="{min(int(m.group(1)), TEXT_WIDTH_TWIPS)}"/>', xml)
    return re.sub(r'<w:tab w:val="center" w:pos="(\d+)"/>',
                  lambda m: f'<w:tab w:val="center" w:pos="{min(int(m.group(1)), TEXT_WIDTH_TWIPS // 2)}"/>', xml)


def cover_copy(docx, dest):
    """A copy of the Word file for the conversion only; the author's file is never edited."""
    with zipfile.ZipFile(docx) as zin, zipfile.ZipFile(dest, 'w', zipfile.ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            data = zin.read(item.filename)
            if item.filename == 'word/document.xml':
                data = fill_cover(data.decode('utf-8')).encode('utf-8')
            elif re.fullmatch(r'word/(header|footer)\d*\.xml', item.filename):
                data = fit_header_tabs(data.decode('utf-8')).encode('utf-8')
            zout.writestr(item, data)


def convert(docx, outdir):
    work = tempfile.mkdtemp(prefix='lo-work-')
    profile = tempfile.mkdtemp(prefix='lo-profile-')
    try:
        copy = os.path.join(work, os.path.basename(docx))
        cover_copy(docx, copy)
        subprocess.run(['soffice', f'-env:UserInstallation=file://{profile}', '--headless', '--convert-to', 'pdf',
                        '--outdir', outdir, copy], check=True, capture_output=True, timeout=3600)
    finally:
        shutil.rmtree(profile, ignore_errors=True)
        shutil.rmtree(work, ignore_errors=True)
    return os.path.join(outdir, os.path.splitext(os.path.basename(docx))[0] + '.pdf')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--only', choices=list(BOOKS))
    ap.add_argument('--books', default='Books')
    ap.add_argument('--check-only', action='store_true', help='check the PDFs already in the folder')
    args = ap.parse_args()
    failed = False
    report = ['# PDF conversion report', '',
              'LibreOffice converts each Word file. Each loss against the Word layout is listed with its page, for the author to accept or reject (R-DEPLOY-005).', '']
    for bid, name in BOOKS.items():
        if args.only and bid != args.only:
            continue
        docx = os.path.join(args.books, name + '.docx')
        pdf = os.path.join(args.books, name + '.pdf')
        if not args.check_only:
            print(f'{bid}: converting {docx} ...', flush=True)
            pdf = convert(docx, args.books)
        failures, facts = check_pdf(docx, pdf)
        status = 'FAIL' if failures else 'pass'
        failed |= bool(failures)
        print(f'{bid}: {status} | pages {facts["pdf_pages"]} of {facts["word_pages"]} in Word | images {facts["pdf_images"]} of {facts["word_media"]} media files')
        for f in failures:
            print(f'  FAIL {f}')
        report += [f'## {name}', '', f'- Result: {status}. Pages {facts["pdf_pages"]} (Word records {facts["word_pages"]}), images {facts["pdf_images"]} (Word holds {facts["word_media"]} media files).']
        subs = [(f, font_match(f)) for f in sorted(fonts_used(docx)) if font_match(f).lower() != f.lower()]
        for want, got in subs:
            report.append(f'- Font loss: the Word file asks for {want}; the PDF uses {got} (not installed here).')
        for page, box in pages_with_clipping(pdf):
            report.append(f'- Layout loss, page {page}: a {box[0]} box at {box[1:]} lies outside the page.')
        report.append('')
    open(os.path.join(args.books, 'pdf-report.md'), 'w', encoding='utf-8').write('\n'.join(report) + '\n')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
