
import { Router } from 'express';
import { prisma } from '../prisma';
import { authRequired } from '../middleware/auth';
import { PaymentService } from '../services/paymentService';

const router = Router();

// Buyer selects payment method and initializes payment
router.post('/:listingId/init', authRequired, async (req, res) => {
  const user = (req as any).user;
  const { listingId } = req.params;
  const { method } = req.body; // 'DIRECT' or 'ESCROW'
  const tx = await prisma.transaction.findUnique({ where: { listingId } });
  if (!tx || tx.buyerId !== user.id) return res.status(404).json({ error: 'Transaction not found' });

  const update = await prisma.transaction.update({ where: { id: tx.id }, data: { method } });
  const init = await PaymentService.initPayment(update.amountCents, { listingId, method });
  res.json({ checkoutUrl: init.checkoutUrl, reference: init.reference });
});

// Webhook or manual confirm payment (demo)
router.post('/:listingId/mark-paid', authRequired, async (req, res) => {
  const user = (req as any).user;
  const { listingId } = req.params;
  const tx = await prisma.transaction.findUnique({ where: { listingId }, include: { listing: true } });
  if (!tx || (tx.buyerId !== user.id && tx.sellerId !== user.id)) return res.status(404).json({ error: 'Transaction not found' });

  const updated = await prisma.transaction.update({ where: { id: tx.id }, data: { status: 'PAID' } });
  await prisma.listing.update({ where: { id: listingId }, data: { status: 'SOLD' } });
  res.json({ ok: true, transaction: updated });
});

export default router;
