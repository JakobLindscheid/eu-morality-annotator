import { NextResponse } from 'next/server';
import { moralFoundations } from '@/lib/moralFoundations';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from '@/app/layout';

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

    const storageRef = ref(storage, `annotations/${userId}.csv`);
    const fileExists = await getDownloadURL(storageRef)
      .then(() => true)
      .catch(() => false);
    let csvContent = "";
    if (fileExists) {
      const res = await fetch(await getDownloadURL(storageRef));
      csvContent = await res.text();
    } else {
      const columnNames = ['userId', 'documentId', ...moralFoundations.map(f => f.id)].join(',');
      csvContent = `${columnNames}\n`;
    }

    const newCsvContent = csvContent + csvRow;
    const fileBlob = new Blob([newCsvContent], { type: 'text/csv' });
    await uploadBytes(storageRef, fileBlob);

    return new NextResponse(null, { status: 200 });
  } catch (error) {
    console.error('Error processing annotation:', error);
    return new NextResponse(null, { status: 500 });
  }
}

export async function GET(req: Request) {
  return new NextResponse(null, { status: 405 });
}


export async function PUT(req: Request) {
  return new NextResponse(null, { status: 405 });
}

