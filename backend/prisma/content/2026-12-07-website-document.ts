/**
 * Asked for on 2026-12-07, with the programme's "Documents for website.docx" (Downloads):
 *  1. About → "Who we are": the document's "Description of the Hydraulic Programme" (aboutText).
 *     Its first paragraph is also the introduction in the blue band on Home.
 *  2. Home card: "The Hydraulic Program at a glance" → "The Hydraulic Program";
 *     "Districts: …" → "Intervention areas: …".
 *  3. Pictures (site_images): "Who we are" gets the document's three photos instead of the logo,
 *     About → Our mission its four photos (about.mission), Partners its MISEREOR slide
 *     (partners.misereor). The Certificates page is gone, so its header pictures are removed.
 *  4. Promotion of hygiene and sanitation: the document's two photos (cover + first photo).
 *  5. Team photos named in the document (Drocelle MUKANEZA and Marie Yvonne INGABIRE chosen with the
 *     site owner).
 * The photos are in frontend/public/photos/{about,partners,field,team}. Old values are written to
 * backups/2026-12-07-before-website-document.json first. Safe to re-run.
 * Run: npx tsx prisma/content/2026-12-07-website-document.ts
 */
import { PrismaClient } from '@prisma/client';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const prisma = new PrismaClient();

const WHO_WE_ARE = [
  'The Hydraulic Programme (PH) of the Catholic Diocese of Ruhengeri is a locally non-governmental organization with over 20 years of experience in improving access to safe and adequate water, promoting hygiene and sanitation, and strengthening climate resilience, particularly in Rwanda’s Northern Province.',
  'With MISEREOR, a German based development organization, as its principal funding partner, the Programme works primarily with vulnerable communities living in remote rural areas where access to safe water remains limited, exposing households to inadequate hygiene and sanitation conditions and increasing their vulnerability to water related challenges.',
  'Through an integrated and community based approach, the Hydraulic Programme contributes to improving access to safe and clean water, strengthening the sustainable and efficient management of water supply infrastructure, and promoting the adoption of appropriate hygiene and sanitation practices at household and community levels. It also supports community based management structures, empowering local populations to take ownership of water infrastructure, participate in its maintenance, and ensure the long term sustainability of water services.',
  'Beyond WASH interventions, the Programme integrates environmental protection and climate change adaptation into its activities. It promotes sustainable natural resource management through tree planting, agroforestry, protection of water sources and riparian zones, and other nature based solutions aimed at reducing environmental degradation and strengthening community resilience to the adverse effects of climate change.',
  'Over the years, the Hydraulic Programme has established strong working relationships with local authorities, community-based organizations, cooperatives, and development partners. Its interventions are guided by the principles of community participation, social inclusion, accountability, environmental sustainability, and local ownership, with particular attention to the needs of vulnerable households.',
  'Through these integrated interventions, the Hydraulic Programme contributes to improving living conditions, protecting public health, promoting environmental sustainability, and building resilient communities with equitable and sustainable access to essential water, sanitation, and hygiene services.',
].join('\n\n');

const PLACES: Record<string, string[]> = {
  'about.portrait': ['/photos/about/who-1.jpg', '/photos/about/who-2.jpg', '/photos/about/who-3.jpg'],
  'about.mission': ['/photos/about/mission-1.jpg', '/photos/about/mission-2.jpg', '/photos/about/mission-3.jpg', '/photos/about/mission-4.jpg'],
  'partners.misereor': ['/photos/partners/misereor-1.jpg', '/photos/partners/misereor-2.jpg', '/photos/partners/misereor-3.jpg', '/photos/partners/misereor-4.jpg'],
  'certificates.header': [],
};

const HYGIENE = { slug: 'hygiene-and-sanitation-promotion-atpc', cover: '/photos/field/hygiene-latrine.jpg', photo: '/photos/field/hygiene-group.jpg' };

const TEAM_PHOTOS: Record<string, string> = {
  'Drocelle MUKANEZA': '/photos/team/drocelle-mukaneza-portrait.png',
  'Marie Yvonne INGABIRE': '/photos/team/marie-yvonne-ingabire-portrait.png',
  'Samson Sylvestre': '/photos/team/samson-sylvestre.png',
  'Claude NTIRENGANYA': '/photos/team/claude-ntirenganya.png',
  'Samson NKUNZWENIMANA': '/photos/team/samson-nkunzwenimana.png',
};

async function main() {
  const site = await prisma.siteInfo.findFirstOrThrow();
  const hygiene = await prisma.project.findUniqueOrThrow({ where: { slug: HYGIENE.slug } });
  const images = await prisma.siteImage.findMany({ where: { place: { in: Object.keys(PLACES) } } });
  const team = await prisma.teamMember.findMany({ where: { name: { in: Object.keys(TEAM_PHOTOS) } } });

  const backup = new URL('../../backups/2026-12-07-before-website-document.json', import.meta.url);
  if (!existsSync(backup)) {
    mkdirSync(new URL('../../backups/', import.meta.url), { recursive: true });
    writeFileSync(
      backup,
      JSON.stringify(
        {
          site: { aboutText: site.aboutText, featureTitle: site.featureTitle, featureText: site.featureText },
          siteImages: images,
          project: { slug: hygiene.slug, coverImage: hygiene.coverImage, content: hygiene.content },
          team: team.map((m) => ({ name: m.name, photo: m.photo })),
        },
        null,
        2,
      ),
    );
  }

  // 1 + 2
  await prisma.siteInfo.update({
    where: { id: site.id },
    data: {
      aboutText: WHO_WE_ARE,
      featureTitle: site.featureTitle.replace(/\s+at a glance\s*$/i, ''),
      featureText: site.featureText.replace(/^Districts:/m, 'Intervention areas:'),
    },
  });

  // 3: each place gets exactly its pictures, in order
  for (const [place, list] of Object.entries(PLACES)) {
    await prisma.siteImage.deleteMany({ where: { place } });
    if (list.length > 0) await prisma.siteImage.createMany({ data: list.map((image, i) => ({ place, image, sortOrder: i + 1 })) });
  }

  // 4: the latrine photo is the cover; the group photo goes first among the project's photos
  let content = hygiene.content;
  if (!content.includes(HYGIENE.photo)) {
    const firstImg = content.indexOf('<img ');
    const tag = `<img src="${HYGIENE.photo}" alt="">`;
    content = firstImg >= 0 ? content.slice(0, firstImg) + tag + content.slice(firstImg) : content + tag;
  }
  await prisma.project.update({ where: { id: hygiene.id }, data: { coverImage: HYGIENE.cover, content } });

  // 5
  for (const m of team) await prisma.teamMember.update({ where: { id: m.id }, data: { photo: TEAM_PHOTOS[m.name] } });
  const missing = Object.keys(TEAM_PHOTOS).filter((n) => !team.some((m) => m.name === n));

  console.log('Who we are, Home card, pictures, hygiene project and team photos updated.');
  if (missing.length) console.log('Not found in the team:', missing.join(', '));
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
