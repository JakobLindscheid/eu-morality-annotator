import { NextResponse } from 'next/server';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const hardcodedDocument = {
    id: 'hardcoded-document-id',
    title: 'Hardcoded Document Title',
    content: 'This is the content of the hardcoded document. No files or databases were used to generate this.',
  };

  return NextResponse.json(hardcodedDocument, { status: 200 });
}