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

if __name__ == '__main__':
    unittest.main()
