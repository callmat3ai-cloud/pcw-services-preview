import re
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

class HomepagePerformance(unittest.TestCase):
    def test_logo_uses_compact_asset(self):
        html = (ROOT / 'index.html').read_text()
        logo = re.search(r'<img[^>]*class="brand-logo-img"[^>]*>', html).group()
        src = re.search(r'src="([^"]+)"', logo).group(1)
        self.assertLess((ROOT / src).stat().st_size, 40000)

    def test_mobile_hero_and_nonblocking_icon_script(self):
        html = (ROOT / 'index.html').read_text()
        self.assertIn('media="(max-width: 768px)" srcset="assets/images/aqua-planters-hero-mobile.webp"', html)
        self.assertIn('src="assets/images/aqua-planters-hero.webp"', html)
        self.assertLess((ROOT / 'assets/images/aqua-planters-hero-mobile.webp').stat().st_size,
                        (ROOT / 'assets/images/aqua-planters-hero.webp').stat().st_size)
        self.assertIn('<script defer src="https://unpkg.com/lucide@latest"></script>', html)

if __name__ == '__main__':
    unittest.main()
