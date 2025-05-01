import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { moralFoundations } from '@/lib/moralFoundations';

export async function POST(req: Request) {
  try {
    const { userId, documentId, annotation } = await req.json();

    // Create binary array based on moralFoundations order
    const binaryArray = moralFoundations.map(foundation => {
      return annotation[foundation.id] ? 1 : 0;
    });


    // Format the data as CSV
    const csvRow = `${userId},${documentId},${binaryArray.join(',')}\n`;


    console.log('Received annotation:', { userId, documentId, annotation });

    // Define the directory and file path
    const dir = path.join(process.cwd(), 'annotations');    
    const filePath = path.join(dir, `${userId}.csv`);

    // Create the directory if it doesn't exist
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    // Check if file is empty to write the header.
    const fileExists = fs.existsSync(filePath);
    if (!fileExists || fs.readFileSync(filePath, 'utf8').length === 0) {
      const columnNames = ['userId', 'documentId', ...moralFoundations.map(f => f.id)].join(',');
      fs.appendFileSync(filePath, `${columnNames}\n`);
    }



    // Append the data to the file
    fs.appendFileSync(filePath, csvRow);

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

