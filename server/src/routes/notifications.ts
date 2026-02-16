
import { Router } from 'express';
import { prisma } from '../prisma';
import { authRequired } from '../middleware/auth';

const router = Router();

router.get('/', authRequired, async (req, res) => {
  const user = (req as any).user;
  const items = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: 'desc' } });
  res.json(items);
});

export default router;
