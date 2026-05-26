import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import { parse } from 'csv-parse/sync';

const prisma = new PrismaClient();

async function main() {
  const csvPath = path.resolve(__dirname, '../data/stardict.csv');

  if (!fs.existsSync(csvPath)) {
    console.error(`CSV file not found at ${csvPath}`);
    console.error('Download ECDICT from: https://github.com/skywind3000/ECDICT');
    console.error('Place stardict.csv in the backend/data/ directory');
    process.exit(1);
  }

  console.log('Reading CSV file...');
  const content = fs.readFileSync(csvPath, 'utf-8');
  const records = parse(content, {
    columns: true,
    skip_empty_lines: true,
    relax_column_count: true,
  });

  console.log(`Parsed ${records.length} entries from CSV`);

  const BATCH_SIZE = 1000;
  let imported = 0;
  let skipped = 0;

  for (let i = 0; i < records.length; i += BATCH_SIZE) {
    const batch = records.slice(i, i + BATCH_SIZE);

    const data = batch
      .filter((r: any) => r.word && r.word.trim().length > 0)
      .map((r: any) => ({
        word: r.word.toLowerCase().trim(),
        phonetic: r.phonetic || null,
        definition: r.definition || null,
        translation: r.translation || null,
        exchange: r.exchange || null,
        tag: r.tag || null,
        bnc: r.bnc ? parseInt(r.bnc) || 0 : 0,
        frq: r.frq ? parseInt(r.frq) || 0 : 0,
      }));

    if (data.length === 0) continue;

    try {
      const result = await prisma.dictionary.createMany({
        data,
        skipDuplicates: true,
      });
      imported += result.count;
    } catch (error) {
      console.error(`Error at batch starting index ${i}:`, error);
      skipped += data.length;
    }

    if (i % 10000 === 0) {
      console.log(`Progress: ${i}/${records.length} processed`);
    }
  }

  console.log(`Import complete: ${imported} imported, ${skipped} skipped`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
