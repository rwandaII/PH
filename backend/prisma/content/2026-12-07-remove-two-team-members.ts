/**
 * Asked for on 2026-12-07: remove Pascal NIRERE and Fidele RWANDANGA NIYORUKUNDO from the team.
 * Their full rows are written to backups/2026-12-07-removed-team-members.json first, so they can be
 * put back. The Home card's "key technical team of 10" follows the new number of people.
 * Safe to re-run. Run: npx tsx prisma/content/2026-12-07-remove-two-team-members.ts
 */
import { PrismaClient } from '@prisma/client';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const prisma = new PrismaClient();
const NAMES = ['Pascal NIRERE', 'Fidele RWANDANGA NIYORUKUNDO'];

async function main() {
  const people = await prisma.teamMember.findMany({ where: { name: { in: NAMES } } });
  const backup = new URL('../../backups/2026-12-07-removed-team-members.json', import.meta.url);
  if (!existsSync(backup)) {
    mkdirSync(new URL('../../backups/', import.meta.url), { recursive: true });
    writeFileSync(backup, JSON.stringify(people, null, 2));
  }
  await prisma.teamMember.deleteMany({ where: { id: { in: people.map((p) => p.id) } } });

  const left = await prisma.teamMember.count();
  const site = await prisma.siteInfo.findFirstOrThrow();
  await prisma.siteInfo.update({
    where: { id: site.id },
    data: { featureText: site.featureText.replace(/key technical team of \d+/, `key technical team of ${left}`) },
  });
  console.log(`Removed ${people.length}: ${people.map((p) => p.name).join(', ') || 'none (already removed)'}. Team now ${left}.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
