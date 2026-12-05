import sys, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pipeline"))
from dd import drawdown, blend
class T(unittest.TestCase):
    def test_guide(self):
        r = drawdown([100, 120, 90, 108])
        self.assertAlmostEqual(r["total"], .08); self.assertAlmostEqual(r["max_dd"], -.25); self.assertAlmostEqual(r["final_dd"], -.10)
        self.assertEqual((r["peak_i"], r["trough_i"], r["recovery_i"]), (1, 2, None))
    def test_recovery(self):
        self.assertEqual(drawdown([100, 80, 100])["recovery_i"], 2)
    def test_blend_no_rebalance(self):
        v = blend([100, 200], [100, 100]); self.assertAlmostEqual(v[1], .6 * 2 + .4)
if __name__ == "__main__": unittest.main()
