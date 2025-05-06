import { NextRequest, NextResponse } from 'next/server';
import { ref, getDownloadURL, listAll } from 'firebase/storage';
import { storage } from '@/app/layout';
 
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const idFromPath = request.nextUrl.pathname.split('/').pop()
  if (!idFromPath){
    return NextResponse.json({ error: 'ID not found in path' }, { status: 400 })
  }
  const id = idFromPath
  try {
    const dirRef = ref(storage, 'documents');
    const fileList = await listAll(dirRef);
    
    const fileUrl = await getDownloadURL(fileList.items[Number(id)]);
    const fileContent = await fetch(fileUrl).then(res => res.text());
    let documentData;
    try {
      documentData = JSON.parse(fileContent);
    } catch (error) {
      console.error('Error parsing JSON:', error);
      return NextResponse.json({ error: 'Failed to parse document JSON' }, { status: 500 });
    }
    if (!documentData) {
      return NextResponse.json({ error: 'Document not found in JSON' }, { status: 404 });
    }
    console.log("Loading document " + documentData.cellarIds);
    const documentResponse = {
      id: documentData.cellarIds,
      title: `Document ${id}`,
      content: documentData.highlighted_text,
      type: documentData.workTypes,
      subjects: documentData.subjects,
      care_p: parseFloat(documentData.care_p) || null,
      fairness_p: parseFloat(documentData.fairness_p) || null,
      loyalty_p: parseFloat(documentData.loyalty_p) || null,
      authority_p: parseFloat(documentData.authority_p) || null,
      sanctity_p: parseFloat(documentData.sanctity_p) || null,
    };
    return NextResponse.json(documentResponse, { status: 200 });
  } catch (error) {
    console.error('Error reading document file:', error);

    return NextResponse.json(
      {
        error: 'Failed to load document data',
      },
      { status: 500 }
    );
  }
}