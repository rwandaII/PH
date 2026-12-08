/**
 * Asked for on 2026-12-03: everything on the site is described with the programme's own document
 * ("Expression of interest for partnership with WaterAid Rwanda", November 2026, Downloads\1.docx),
 * with nothing added that the document does not say, and no new topics.
 *
 * The database already followed the document; these are the only places that said something else:
 *  1. Home introduction (heroText): "strive to ... protect living area" → the document's sentence.
 *  2. Where we work (areasText): the long census citation → the document's "(NISR), 2023".
 *  3. Water supply service summary: "underground water", "water purification in region without
 *     underground water sources" → the document's description.
 *  4. Human capacity building project: text from another paper → the document's "Capacity Building"
 *     (2.3 Key achievements). Title, photos and web address unchanged.
 * The old values are written to backups/2026-12-03-before-eoi-match.json first.
 * Safe to re-run. Run: npx tsx prisma/content/2026-12-03-match-eoi-document.ts
 */
import { PrismaClient } from '@prisma/client';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const prisma = new PrismaClient();

const SOURCE =
  '<p><em>Source: “Expression of interest for partnership with WaterAid Rwanda”, Hydraulic Programme of Ruhengeri Diocese, November 2026.</em></p>';

async function main() {
  const site = await prisma.siteInfo.findFirstOrThrow();
  const water = await prisma.service.findUniqueOrThrow({ where: { slug: 'water-supply' } });
  const human = await prisma.project.findUniqueOrThrow({ where: { slug: 'human-capacity-building' } });

  const backup = new URL('../../backups/2026-12-03-before-eoi-match.json', import.meta.url);
  if (!existsSync(backup)) {
    mkdirSync(new URL('../../backups/', import.meta.url), { recursive: true });
    writeFileSync(
      backup,
      JSON.stringify(
        {
          site: { heroText: site.heroText, areasText: site.areasText },
          service: { slug: water.slug, summary: water.summary },
          project: { slug: human.slug, summary: human.summary, content: human.content },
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
      heroText:
        'Operating since 2007, the Hydraulic Program of Ruhengeri Diocese aims to supply beneficiaries with potable and sufficient water, and promote hygiene and sanitation, especially for people in the most remote areas.',
      areasText: (site.areasText ?? '').replace(
        /\(National Institute of Statistics of Rwanda, Fifth Rwanda Population and Housing Census, Main Indicators Report, February 2023\)/,
        '(National Institute of Statistics of Rwanda (NISR), 2023)',
      ),
    },
  });

  // 3
  await prisma.service.update({
    where: { id: water.id },
    data: {
      summary:
        'Extraction, collection, treatment, storage and distribution of water to communities and other stakeholders, particularly in remote and rural areas, and rainwater harvesting to improve access to safe and reliable water.',
    },
  });

  // 4: keep the project's photos, replace its words with the document's
  const photos = (human.content.match(/<img [^>]*>/g) ?? []).join('');
  await prisma.project.update({
    where: { id: human.id },
    data: {
      summary:
        'Training, workshops, meetings and community mobilization to strengthen beneficiaries’ knowledge, skills and ability to bring about positive changes in their communities.',
      content: [
        '<p>The Hydraulic Program places strong emphasis on capacity building through training, workshops, meetings and community mobilization to strengthen beneficiaries’ knowledge, skills and ability to bring about positive changes in their communities.</p>',
        '<p>Beneficiaries are trained and organized into various community-based structures, including water users’ committees, water point management committees, hygiene clubs, water service cooperatives and savings and internal lending communities. These structures play an active role in promoting good hygiene and sanitation practices, managing and maintaining water infrastructure, strengthening community participation and improving household livelihoods.</p>',
        '<p>Working closely with the Program’s field extensionists, their activities are adapted to local needs and living conditions, thereby fostering community ownership, self-reliance and the sustainability of project interventions.</p>',
        photos,
        SOURCE,
      ].join('\n'),
    },
  });

  console.log('Home introduction, Where we work, Water supply summary and Human capacity building now follow the document');
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
