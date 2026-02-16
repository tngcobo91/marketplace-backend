
import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import dayjs from 'dayjs';
import { prisma } from '../prisma';
import { authRequired } from '../middleware/auth';
import { UPLOAD_DIR, LIVE_BID_HOURS } from '../config';
import { findWishlistersForListing } from '../services/wishlistService';
import { sendEmail } from '../services/notificationService';
import { sellerItemLiveEmail, wishlistNewItemEmail } from '../services/emailTemplates';

const router = Router();

const storage = multer.diskStorage({
  destination: function (_req, _file, cb) {
    cb(null, path.join(process.cwd(), UPLOAD_DIR));
  },
  filename: function (_req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const upload = multer({ storage, limits: { files: 5 } });

function listingFeeFor(priceCents: number) {
  const rands = priceCents / 100;
  if (rands <= 1999) return 1199; // R11.99
  if (rands <= 5999) return 1599; // R15.99
  return 2599; // R25.99
}

router.get('/', async (_req, res) => {
  const listings = await prisma.listing.findMany({
    where: { status: { in: ['LIVE', 'FINALIZING_BID'] } },
    include: { images: true, category: true, bids: true },
    orderBy: { createdAt: 'desc' }
  });
  res.json(listings);
});

router.post('/new', authRequired, upload.array('images', 5), async (req, res) => {
  const user = (req as any).user;
  const { title, description, priceRands } = req.body;
  if (!title || !priceRands) return res.status(400).json({ error: 'Missing fields' });
  const priceCents = Math.round(Number(priceRands) * 100);

  const files = (req.files as Express.Multer.File[]) || [];
  if (files.length > 5) return res.status(400).json({ error: 'Max 5 images' });

  const listing = await prisma.listing.create({ data: {
    sellerId: user.id,
    title,
    description: description || '',
    priceCents,
    status: 'PENDING_REVIEW',
  }});

  let order = 0;
  for (const f of files) {
    await prisma.listingImage.create({ data: { listingId: listing.id, url: '/uploads/' + path.basename(f.path), order: order++ } });
  }

  const feeCents = listingFeeFor(priceCents);
  res.json({ listingId: listing.id, listingFeeCents: feeCents });
});

router.post('/:id/pay-fee', authRequired, async (req, res) => {
  const user = (req as any).user;
  const { id } = req.params;
  const listing = await prisma.listing.findUnique({ where: { id } });
  if (!listing || listing.sellerId !== user.id) return res.status(404).json({ error: 'Listing not found' });
  // For demo, mark paid immediately
  await prisma.listing.update({ where: { id }, data: { listingFeePaid: true } });
  res.json({ ok: true });
});

router.post('/:id/admin-approve', async (req, res) => {
  // Simple admin endpoint (protect with real admin auth in production)
  const { id } = req.params;
  const { categoryId } = req.body;
  const listing = await prisma.listing.update({ where: { id }, data: {
    status: 'LIVE',
    categoryId,
    approvedAt: new Date(),
    liveBidEndAt: dayjs().add(LIVE_BID_HOURS, 'hour').toDate(),
  }, include: { seller: true } });

  // Notify seller via email
  const email = sellerItemLiveEmail(listing.seller.name, listing.title);
  await sendEmail(listing.seller.email, email.subject, email.html);

  // Notify wishlisters
  const wishlisters = await findWishlistersForListing(listing.id);
  for (const wl of wishlisters) {
    const e = wishlistNewItemEmail(listing.title);
    await sendEmail(wl.email, e.subject, e.html);
  }

  res.json({ ok: true });
});

router.get('/:id', async (req, res) => {
  const { id } = req.params;
  const listing = await prisma.listing.findUnique({ where: { id }, include: { images: true, bids: { include: { bidder: true }, orderBy: { createdAt: 'desc' } }, seller: true, category: true } });
  if (!listing) return res.status(404).json({ error: 'Not found' });
  res.json(listing);
});

export default router;
