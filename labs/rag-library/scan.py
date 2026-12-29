"""Optional offline OCR demonstration. Requires pdftoppm and Tesseract English data."""
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory

from fpdf import FPDF
from pypdf import PdfReader

from intake import fixture


def render(pdf, page, out):
    run(["pdftoppm", "-f", str(page), "-l", str(page), "-singlefile",
         "-r", "200", "-png", str(pdf), str(out)], check=True, timeout=30)
    return out.with_suffix(".png")


def main():
    with TemporaryDirectory() as directory:
        root = Path(directory)
        fixture(root)
        # Simulate scanning. Only the rendered image goes into this new PDF.
        image = render(root / "fees.pdf", 2, root / "source")
        scan = FPDF()
        scan.add_page()
        scan.image(str(image), x=0, y=0, w=scan.w)
        path = root / "scan.pdf"
        scan.output(path)
        original = PdfReader(path).pages[0].extract_text()
        print("text layer:", repr(original))
        if original.strip():
            raise ValueError("expected image-only fixture")
        raster = render(path, 1, root / "scan")
        result = run(["tesseract", str(raster), "stdout", "-l", "eng", "--psm", "6"],
                     check=True, capture_output=True, text=True, timeout=30)
        print("recognized:", result.stdout.strip())
        if result.stdout.strip() != "Express delivery costs 7 dollars.":
            raise ValueError("review the recognized amount against the page")


if __name__ == "__main__":
    main()
