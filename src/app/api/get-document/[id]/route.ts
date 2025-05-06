import { NextRequest, NextResponse } from 'next/server';
import { parse } from 'csv-parse/sync';
import { ref, getDownloadURL } from 'firebase/storage';
import { storage } from '@/app/layout';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const idFromPath = request.nextUrl.pathname.split('/').pop()
  if (!idFromPath){
    return NextResponse.json({ error: 'ID not found in path' }, { status: 400 })
  }
  const id = idFromPath
  try {
    const fileRef = ref(storage, 'data/2020_moral.csv');
    const fileUrl = await getDownloadURL(fileRef);
    const fileContent = await fetch(fileUrl).then(res => res.text());

    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
    });

    if (records.length === 0 || !records[parseInt(id)]) {
      return NextResponse.json({ error: 'No documents found in CSV' }, { status: 404 });
    }
    const document_record = records[parseInt(id)];
    const document = {
      id: document_record.cellarIds,
      title: `Document ${id}`,
      content: document_record.highlighted_text,
      care_p: parseFloat(document_record.care_p) || null,
      fairness_p: parseFloat(document_record.fairness_p) || null,
      loyalty_p: parseFloat(document_record.loyalty_p) || null,
      authority_p: parseFloat(document_record.authority_p) || null,
      sanctity_p: parseFloat(document_record.sanctity_p) || null,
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