import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs/promises';
import path from 'path';
import { parse } from 'csv-parse/sync';

export async function GET(request: NextRequest) {
  const idFromPath = request.nextUrl.pathname.split('/').pop()
  if (!idFromPath){
    return NextResponse.json({ error: 'ID not found in path' }, { status: 400 })
  }
  const id = idFromPath
  try {
    const filePath = path.join(process.cwd(), 'data', '2020_moral_test.csv');
    const fileContent = await fs.readFile(filePath, 'utf-8');

    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
    });

    if (records.length === 0 || !records[parseInt(id)]) {
      return NextResponse.json({ error: 'No documents found in CSV' }, { status: 404 });
    }
    const firstDocument = records[parseInt(id)];
    const document = {
      id: firstDocument.cellarIds,
      title: `Document ${id}`,
      content: firstDocument.texts,
      labels: firstDocument.labels
    };

    return NextResponse.json(document, { status: 200 });
  } catch (error) {
    console.error('Error reading or parsing CSV:', error);

    return NextResponse.json(
      {
        error: 'Failed to load document data',
      },
      { status: 500 }
    );
  }
}