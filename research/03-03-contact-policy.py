"""Four-region adapter for original contact detector output.

The contact prediction is not a ground truth. Pin permission is separate
and only asserted when independently measured runtime geometry AND the authored
fixed-point intent are available. Evaluation labels must never control a pin. Intent code: -1 unknown, 0 release
(includes intentional slide, flight or a non-pivot region), 1 fixed.
A rotating planted foot may have a single fixed region; its other region
must remain released. This is a constraint adapter, not a new classifier.
"""
import numpy as np

ORDER=("LH","LF","RH","RF")
def apply_authored_release(predicted,release_command):
    """Suppress a pin request on a region explicitly released by choreography.
    This does not infer a fixed support from contact or change contact itself.
    No reference labels or evaluation data are inputs.
    """
    p=np.asarray(predicted);r=np.asarray(release_command)
    if p.ndim!=2 or p.shape[1]!=4 or p.shape!=r.shape or not np.isin(p,[0,1]).all() or not np.isin(r,[0,1]).all():
        raise ValueError("expected binary N x 4 requests and release commands")
    return p.astype(bool)&~r.astype(bool)

def resolve(predicted,observed,intent,*,geometry=None,anchor_contact=None):
    p=np.asarray(predicted)
    g=np.asarray(observed)
    i=np.asarray(intent)
    if p.ndim!=2 or p.shape[1]!=4 or p.shape!=g.shape or p.shape!=i.shape:
        raise ValueError("expected matching N x 4 LH LF RH RF")
    if not np.isin(p,[0,1]).all() or not np.isin(g,[-1,0,1]).all() or not np.isin(i,[-1,0,1]).all():
        raise ValueError("invalid labels")
    # Runtime geometry is an independently calculated input, not the held-out
    # pressure/reference labels. Without geometry no pin is verified.
    h=np.full(p.shape,-1,dtype=np.int8) if geometry is None else np.asarray(geometry)
    if h.shape!=p.shape or not np.isin(h,[-1,0,1]).all():
        raise ValueError('invalid runtime geometry')
    # Actual region contact must not depend on whether that region is
    # requested to remain fixed. A moving, grounded sole still touches.
    a=h if anchor_contact is None else np.asarray(anchor_contact)
    if a.shape!=p.shape or not np.isin(a,[-1,0,1]).all():
        raise ValueError('invalid anchor contact')
    eligible=(h==1)&(a==1)
    effective=np.where(h>=0,h,p).astype(np.int8)
    # Reference is returned solely for evaluation. Never allow it to
    # replace the estimate or affect the runtime decision.
    return dict(contact_estimate=p.astype(bool),
                observed_contact=g.astype(np.int8),
                effective_contact=effective,
                geometric_contact=h.astype(np.int8),
                intent=i.astype(np.int8),
                anchor_contact=a.astype(np.int8),
                pin=eligible&(i==1),
                unknown_geometry=(h==-1),
                unmet=(i==1)&~eligible,
                unknown_contact=(g==-1),
                unknown_intent=(i==-1))

if __name__=="__main__":
    import itertools,json,unittest
    class Tests(unittest.TestCase):
        def test_independent_four_regions(self):
            for bits in itertools.product((0,1),repeat=4):
                y=np.array([bits])
                out=resolve(1-y,y,y,geometry=y)
                np.testing.assert_array_equal(out["effective_contact"],y)
                np.testing.assert_array_equal(out["contact_estimate"],1-y)
                np.testing.assert_array_equal(out["pin"],y.astype(bool))
                # Change only the held-out labels; every runtime output must agree.
                other=resolve(1-y,1-y,y,geometry=y)
                for key in ("effective_contact","contact_estimate","pin","unmet","unknown_geometry"):
                    np.testing.assert_array_equal(out[key],other[key])
        def test_known_slides_and_jump(self):
            for side in (0,2):
                y=np.zeros((120,4),np.int8);y[:,side:side+2]=1
                i=y.copy();i[20:50,side:side+2]=0
                y[80:100]=0;i[80:100]=0
                o=resolve(np.ones_like(y),y,i,geometry=y)
                self.assertFalse(o["pin"][20:50].any())
                self.assertFalse(o["pin"][80:100].any())
                self.assertTrue(o["pin"][:20,side:side+2].all())
        def test_pivot(self):
            for pivot in range(4):
                g=np.ones((10,4),np.int8);i=np.zeros_like(g);i[:,pivot]=1
                o=resolve(g,g,i,geometry=g);np.testing.assert_array_equal(o["pin"],i.astype(bool))
        def test_unknown_not_fixed(self):
            for g,i in itertools.product((-1,0,1),repeat=2):
                y=np.full((1,4),g);z=np.full((1,4),i)
                o=resolve(np.ones_like(y),y,z,geometry=y)
                self.assertEqual(int(o["pin"].sum()),4 if g==i==1 else 0)
                self.assertEqual(int(o["unknown_contact"].sum()),4 if g==-1 else 0)
        def test_no_reference_leak_or_fabricated_geometry(self):
            p=np.ones((1,4),int);i=p.copy()
            for g in (-1,0,1):
                out=resolve(p,np.full_like(p,g),i)
                self.assertFalse(out["pin"].any())
                self.assertTrue(out["unmet"].all())
                self.assertTrue(out["unknown_geometry"].all())
                np.testing.assert_array_equal(out["effective_contact"],p)
                out=resolve(p,np.full_like(p,g),i,geometry=np.zeros_like(p))
                self.assertFalse(out["pin"].any())
                self.assertFalse(out["effective_contact"].any())
        def test_contact_independent_of_anchor_and_intent(self):
            g=np.ones((3,4),int);a=g.copy();a[:,1]=0
            out=resolve(g,np.full_like(g,-1),g,geometry=g,anchor_contact=a)
            np.testing.assert_array_equal(out["effective_contact"],g)
            self.assertFalse(out["pin"][:,1].any())
            self.assertTrue(out["unmet"][:,1].all())
            release=resolve(g,np.full_like(g,-1),np.zeros_like(g),geometry=g,anchor_contact=np.zeros_like(g))
            np.testing.assert_array_equal(release["effective_contact"],out["effective_contact"])
            self.assertFalse(release["pin"].any())
            self.assertFalse(release["unmet"].any())
        def test_authored_release(self):
            for bits in itertools.product((0,1),repeat=4):
                p=np.ones((1,4),bool);r=np.array([bits],bool)
                np.testing.assert_array_equal(apply_authored_release(p,r),~r)
                np.testing.assert_array_equal(apply_authored_release(~p,r),~p)
            with self.assertRaises(ValueError):
                apply_authored_release(np.ones((1,4)),np.full((1,4),-1))
        def test_shape_and_value(self):
            with self.assertRaises(ValueError):resolve([[1]],[[1]],[[1]])
            with self.assertRaises(ValueError):resolve([[2,0,0,0]],[[1,0,0,0]],[[1,0,0,0]])
    unittest.main(verbosity=2)
