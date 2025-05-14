import { NextRequest, NextResponse } from 'next/server';
import { readFile } from '@/lib/firebaseStorageUtils';
 
export async function GET(request: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  
  const { userId } = await params;
  console.log(userId)

  let csvContent = await readFile(`annotations/${userId}.csv`);
  let progress = 0;
  if (csvContent) {
    progress = csvContent.split("\n").length-2;
  }

  return NextResponse.json({ progress: progress }, { status: 200});
}