/**
 * Asked for on 2026-11-25: the Home page card (beside the introduction) shows a summary of the
 * program instead of a news story. Every fact is already on the site: since 2007 (hero text),
 * the four areas of work (projects), the core districts (site info), 14 partners and the key
 * technical team of 10. Staff can change it any time in Dashboard → Home page card.
 * Run: npx tsx prisma/content/2026-11-25-home-card-summary.ts
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const [partners, team] = await Promise.all([prisma.partner.count(), prisma.teamMember.count()]);
  const card = await prisma.siteInfo.updateMany({
    data: {
      featureTitle: 'The Hydraulic Program at a glance',
      featureText: [
        'Serving Ruhengeri Diocese since 2007.',
        'Areas of work: water supply, promotion of hygiene and sanitation, protection of environment and human capacity building.',
        'Districts: Musanze, Gakenke, Burera and Nyabihu.',
        `${partners} partners and a key technical team of ${team}.`,
      ].join('\n'),
      featureButton: 'About us',
      featureLink: '/about',
    },
  });
  console.log(`Home card set to the program summary (${card.count} row)`);
}

main().finally(() => prisma.$disconnect());
