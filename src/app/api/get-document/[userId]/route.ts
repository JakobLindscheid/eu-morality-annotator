import { NextRequest, NextResponse } from 'next/server';
import { readFile } from '@/lib/firebaseStorageUtils';
 
export async function GET(request: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  
  const { userId } = await params;
  let documentId = '';
  
  // read user data to find skipped and completed mandatory docs
  let userData = {skipped: [], mandatoryCompleted: []};
  try {
    const userFileContent = await readFile(`progress/${userId}.json`, true, JSON.stringify(userData));
    if (userFileContent) {
      userData = JSON.parse(userFileContent);
    }
  } catch (error) {
    console.error('Error retrieving user data:', error);
    return NextResponse.json(
      {
        error: 'Failed to load user data',
      },
      { status: 500 }
    );
  }
  const skipped: string[] = userData.skipped;
  const mandatoryCompleted: string[] = userData.mandatoryCompleted;
  
  // read available mandatory/non-mandatory documents
  // to provide either the next mandatory one or a new random 
  // one if all mandatory ones are done
  try {
    const mandatoryFile = await readFile(`mandatory_ids.csv`);
    if (!mandatoryFile) {
      throw new Error('Mandatory file not found');
    }

    let mandatoryDocs = mandatoryFile.split("\n").map((doc) => doc.trim()).filter((doc) => doc != '');
    // shuffle array so the mandatory documents
    mandatoryDocs.sort(() => Math.random() - 0.5);
    if (mandatoryDocs.length > mandatoryCompleted.length) {
      // Show the next mandatory doc
      for (let i = 0; i < mandatoryDocs.length; i++) {
        if (!mandatoryCompleted.includes(mandatoryDocs[i]) && mandatoryDocs[i] != '') {
          documentId = mandatoryDocs[i];
          break
        }
      }
      if (documentId == '') {
        throw new Error('Something went wrong finding the next mandatory document.')
      }
    
    } else {
      // all mandatory files completed -> show a new random one
      const nonMandatoryFile = await readFile('non_mandatory_ids.csv')
      if (!nonMandatoryFile) {
        throw new Error('Non-mandatory file not found');
      }
      
      let nonMandatoryDocs = nonMandatoryFile.split("\n").map((doc) => doc.trim()).filter((doc) => doc != '');

      // shuffle array so the next document is random
      nonMandatoryDocs.sort(() => Math.random() - 0.5);
      
      const completedFile = await readFile('completed_ids.csv')
      let completedDocs: string[] = []
      if (completedFile) {
        completedDocs = completedFile.split("\n").map((doc) => doc.trim()).filter((doc) => doc != '');
      }
      
      documentId = 'thank_you'
      for (let i = 0; i < nonMandatoryDocs.length; i++) {
        if (!completedDocs.includes(nonMandatoryDocs[i]) && !skipped.includes(nonMandatoryDocs[i]) && nonMandatoryDocs[i] != '') {
          documentId = nonMandatoryDocs[i];
          break
        }
      }
    }
  } catch (error) {
    console.error('Error reading document completion data:', error);

    return NextResponse.json(
      {
        error: 'Failed to read document completion data.',
      },
      { status: 500 }
    );
  }

  // retrieve document
  try {
    console.log("Loading document " + documentId);
    const fileContent = await readFile(`short_documents/${documentId}.json`)
    if (!fileContent) {
      throw new Error('Document not found: ' + `short_documents/${documentId}.json`);
    }

    let documentData;
    try {
      documentData = JSON.parse(fileContent);
    } catch (error) {
      console.error('Error parsing JSON:', error);
      return NextResponse.json({ error: 'Failed to parse document JSON' }, { status: 500 });
    }
    const documentResponse = {
      id: documentData.cellarIds,
      content: documentData.text,
      type: documentData.workTypes,
      subjects: documentData.subjects,
      mandatory: documentData.mandatory,
      date: documentData.dates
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