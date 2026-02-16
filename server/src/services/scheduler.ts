
import cron from 'node-cron';
import dayjs from 'dayjs';
import { prisma } from '../prisma';

export function startSchedulers() {
  // Runs every minute
  cron.schedule('* * * * *', async () => {
    const now = dayjs();

    // 1) Expire LIVE listings past liveBidEndAt; close unsold
    const expired = await prisma.listing.findMany({
      where: { status: 'LIVE', liveBidEndAt: { lt: now.toDate() } },
      include: { bids: true }
    });
    for (const l of expired) {
      if (!l.acceptedBidId) {
        await prisma.listing.update({ where: { id: l.id }, data: { status: 'CLOSED' } });
      }
    }

    // 2) Handle FINALIZING_BID with missed payment deadlines → revert to LIVE if still within 24h window
    const finalizing = await prisma.listing.findMany({
      where: { status: 'FINALIZING_BID', finalizingDeadline: { lt: now.toDate() } },
    });
    for (const l of finalizing) {
      if (l.liveBidEndAt && dayjs(l.liveBidEndAt).isAfter(now)) {
        // Re-open live bids
        await prisma.listing.update({ where: { id: l.id }, data: { status: 'LIVE', acceptedBidId: null, finalizingDeadline: null } });
      } else {
        // Close auction
        await prisma.listing.update({ where: { id: l.id }, data: { status: 'CLOSED' } });
      }
    }
  });
}
