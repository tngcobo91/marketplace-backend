
import { Router } from 'express';
import { prisma } from '../prisma';
import { authRequired } from '../middleware/auth';
import dayjs from 'dayjs';
import { FINALIZING_PAYMENT_MINUTES } from '../config';
import { emitNewBid } from '../sockets/bids';
import { sendEmail } from '../services/notificationService';
import { bidAcceptedEmail } from '../services/emailTemplates';
import { Server } from 'socket.io';

const router = Router();

// Bids require socket.io server; we'll attach io on request via app locals in index.ts if needed;
// For simplicity, we re-import server instance at emit time via a global (set in index.ts)

// Place bid
router.post('/:listingId/place', authRequired, async (req, res) => {
  const user = (req as any).user;
  const { listingId } = req.params;
  const { amountRands } = req.body;
  const amountCents = Math.round(Number(amountRands) * 100);
  const listing = await prisma.listing.findUnique({ where: { id: listingId }, include: { seller: true } });
  if (!listing || listing.status !== 'LIVE') return res.status(400).json({ error: 'Listing not live' });
  if (listing.liveBidEndAt && dayjs(listing.liveBidEndAt).isBefore(dayjs())) return res.status(400).json({ error: 'Bidding ended' });

  const bid = await prisma.bid.create({ data: { listingId, bidderId: user.id, amountCents } });

  // Emit to socket room
  // (In a real setup, we'd access io instance here to emit)
  // emitNewBid(io, listingId, bid);

  res.json(bid);
});

// Seller accepts a bid
router.post('/:bidId/accept', authRequired, async (req, res) => {
  const user = (req as any).user;
  const { bidId } = req.params;
  const bid = await prisma.bid.findUnique({ where: { id: bidId }, include: { listing: { include: { seller: true } }, bidder: true } });
  if (!bid) return res.status(404).json({ error: 'Bid not found' });
  if (bid.listing.sellerId !== user.id) return res.status(403).json({ error: 'Not your listing' });
  if (bid.listing.status !== 'LIVE') return res.status(400).json({ error: 'Listing not live' });

  const finalizingDeadline = dayjs().add(FINALIZING_PAYMENT_MINUTES, 'minute').toDate();
  await prisma.listing.update({ where: { id: bid.listingId }, data: { status: 'FINALIZING_BID', acceptedBidId: bid.id, finalizingDeadline } });

  // Create pending transaction
  await prisma.transaction.create({ data: {
    listingId: bid.listingId,
    buyerId: bid.bidderId,
    sellerId: bid.listing.sellerId,
    amountCents: bid.amountCents,
    method: 'DIRECT', // default; buyer can update to ESCROW on payment init
    status: 'PENDING_PAYMENT',
    paymentDueAt: finalizingDeadline,
  }});

  // Notify buyer via email
  const email = bidAcceptedEmail(bid.listing.title);
  await sendEmail(bid.bidder.email, email.subject, email.html);

  res.json({ ok: true });
});

export default router;
