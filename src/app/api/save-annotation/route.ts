import { NextResponse } from 'next/server';
import { moralFoundations } from '@/lib/moralFoundations';
import { ref, uploadBytes } from "firebase/storage";
import { storage } from '@/app/layout';
import { readFile } from '@/lib/firebaseStorageUtils';

export async function POST(req: Request) {
  try {
    const { userId, documentName, annotation } = await req.json();

    // Create binary array based on moralFoundations order
    const binaryArray = moralFoundations.map(foundation => {
      return annotation[foundation.id] ? 1 : 0;
    });


    // Format the data as CSV
    const csvRow = `${userId},${documentName},${binaryArray.join(',')}\n`;

    console.log('Received annotation:', { userId, documentName, annotation });

    let csvContent = await readFile(`annotations/${userId}.csv`);
    if (!csvContent) {
      const columnNames = ['userId', 'documentId', ...moralFoundations.map(f => f.id)].join(',');
      csvContent = `${columnNames}\n`;
    }

    const newCsvContent = csvContent + csvRow;
    const fileBlob = new Blob([newCsvContent], { type: 'text/csv' });
    await uploadBytes(ref(storage, `annotations/${userId}.csv`), fileBlob);

    return NextResponse.json({progress: newCsvContent.split("\n").length-2}, { status: 200 });
  } catch (error) {
    console.error('Error processing annotation:', error);
    return new NextResponse(null, { status: 500 });
  }
}

