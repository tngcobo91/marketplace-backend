
import { prisma } from '../prisma';

export async function findWishlistersForListing(listingId: string) {
  const listing = await prisma.listing.findUnique({
    where: { id: listingId },
    include: { category: true }
  });
  if (!listing) return [];
  const wishByCategory = listing.categoryId ? await prisma.wishlistItem.findMany({
    where: { categoryId: listing.categoryId },
    include: { user: true }
  }) : [];
  const wishByKeyword = await prisma.wishlistItem.findMany({
    where: listing.title ? { keyword: { contains: listing.title.split(' ')[0], mode: 'insensitive' } } : {},
    include: { user: true }
  });
  const map = new Map<string, any>();
  for (const w of [...wishByCategory, ...wishByKeyword]) {
    map.set(w.userId, w.user);
  }
  return Array.from(map.values());
}
