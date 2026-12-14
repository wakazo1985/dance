"""Four-region adapter for original contact detector output.

The contact prediction is not a ground truth. Pin permission is separate
and only asserted when an independent contact observation AND the authored
fixed-point intent are available. Intent code: -1 unknown, 0 release
(includes intentional slide, flight or a non-pivot region), 1 fixed.
A rotating planted foot may have a single fixed region; its other region
must remain released. This is a constraint adapter, not a new classifier.
"""
import numpy as np

ORDER=("LH","LF","RH","RF")
def resolve(predicted,observed,intent):
    p=np.asarray(predicted)
    g=np.asarray(observed)
    i=np.asarray(intent)
    if p.ndim!=2 or p.shape[1]!=4 or p.shape!=g.shape or p.shape!=i.shape:
        raise ValueError("expected matching N x 4 LH LF RH RF")
    if not np.isin(p,[0,1]).all() or not np.isin(g,[-1,0,1]).all() or not np.isin(i,[-1,0,1]).all():
        raise ValueError("invalid labels")
    # Separate measurement from estimate. Preserve missing truth.
    return dict(contact_estimate=p.astype(bool),
                observed_contact=g.astype(np.int8),
                effective_contact=np.where(g>=0,g,p).astype(np.int8),
                intent=i.astype(np.int8),
                pin=(g==1)&(i==1),
                unknown_contact=(g==-1),
                unknown_intent=(i==-1))

if __name__=="__main__":
    import itertools,json,unittest
    class Tests(unittest.TestCase):
        def test_independent_four_regions(self):
            for bits in itertools.product((0,1),repeat=4):
                y=np.array([bits])
                out=resolve(1-y,y,y)
                np.testing.assert_array_equal(out["effective_contact"],y)
                np.testing.assert_array_equal(out["contact_estimate"],1-y)
                np.testing.assert_array_equal(out["pin"],y.astype(bool))
        def test_known_slides_and_jump(self):
            for side in (0,2):
                y=np.zeros((120,4),np.int8);y[:,side:side+2]=1
                i=y.copy();i[20:50,side:side+2]=0
                y[80:100]=0;i[80:100]=0
                o=resolve(np.ones_like(y),y,i)
                self.assertFalse(o["pin"][20:50].any())
                self.assertFalse(o["pin"][80:100].any())
                self.assertTrue(o["pin"][:20,side:side+2].all())
        def test_pivot(self):
            for pivot in range(4):
                g=np.ones((10,4),np.int8);i=np.zeros_like(g);i[:,pivot]=1
                o=resolve(g,g,i);np.testing.assert_array_equal(o["pin"],i.astype(bool))
        def test_unknown_not_fixed(self):
            for g,i in itertools.product((-1,0,1),repeat=2):
                y=np.full((1,4),g);z=np.full((1,4),i)
                o=resolve(np.ones_like(y),y,z)
                self.assertEqual(int(o["pin"].sum()),4 if g==i==1 else 0)
                self.assertEqual(int(o["unknown_contact"].sum()),4 if g==-1 else 0)
        def test_shape_and_value(self):
            with self.assertRaises(ValueError):resolve([[1]],[[1]],[[1]])
            with self.assertRaises(ValueError):resolve([[2,0,0,0]],[[1,0,0,0]],[[1,0,0,0]])
    unittest.main(verbosity=2)
