/**
 * Asked for on 2026-12-07: every team photo with its background removed (transparent PNGs in
 * frontend/public/photos/team, shown on the site's light-blue circle), Marie Yvonne INGABIRE's photo
 * back to her passport photo from "Documents for website.docx" (2026-12-08: the photo in "Photo Yvonne.docx"
 * is Drocelle MUKANEZA's), and Joseph UWIZEYE's photo added (WhatsApp photo).
 * Old photo paths are written to backups/2026-12-07-before-team-photo-cutouts.json first. Safe to re-run.
 * Run: npx tsx prisma/content/2026-12-07-team-photo-cutouts.ts
 */
import { PrismaClient } from '@prisma/client';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const prisma = new PrismaClient();

const PHOTOS: Record<string, string> = {
  'Drocelle MUKANEZA': '/photos/team/drocelle-mukaneza-portrait.png',
  'Marie Yvonne INGABIRE': '/photos/team/marie-yvonne-ingabire-portrait.png',
  'Samson Sylvestre': '/photos/team/samson-sylvestre.png',
  'Claude NTIRENGANYA': '/photos/team/claude-ntirenganya.png',
  'Samson NKUNZWENIMANA': '/photos/team/samson-nkunzwenimana.png',
  'Joseph UWIZEYE': '/photos/team/joseph-uwizeye.png',
};

async function main() {
  const team = await prisma.teamMember.findMany({ where: { name: { in: Object.keys(PHOTOS) } } });
  const backup = new URL('../../backups/2026-12-07-before-team-photo-cutouts.json', import.meta.url);
  if (!existsSync(backup)) {
    mkdirSync(new URL('../../backups/', import.meta.url), { recursive: true });
    writeFileSync(backup, JSON.stringify(team.map((m) => ({ name: m.name, photo: m.photo })), null, 2));
  }
  for (const m of team) await prisma.teamMember.update({ where: { id: m.id }, data: { photo: PHOTOS[m.name] } });
  const missing = Object.keys(PHOTOS).filter((n) => !team.some((m) => m.name === n));
  console.log(`Updated ${team.length} team photos.`);
  if (missing.length) console.log('Not found in the team:', missing.join(', '));
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
