
import { Router } from 'express';
import { prisma } from '../prisma';

const router = Router();

// NOTE: For demo, no admin auth. Add real admin auth/roles in production.
router.get('/pending-listings', async (_req, res) => {
  const items = await prisma.listing.findMany({ where: { status: 'PENDING_REVIEW', listingFeePaid: true }, include: { images: true, seller: true } });
  res.json(items);
});

router.post('/verify-seller/:userId', async (req, res) => {
  const { userId } = req.params;
  const { status } = req.body; // APPROVED / REJECTED
  await prisma.user.update({ where: { id: userId }, data: { sellerVerified: status === 'APPROVED' } });
  await prisma.sellerVerification.updateMany({ where: { userId }, data: { status } });
  res.json({ ok: true });
});

export default router;
