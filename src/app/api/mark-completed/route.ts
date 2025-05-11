import { NextResponse } from 'next/server';
import { moralFoundations } from '@/lib/moralFoundations';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from '@/app/layout';
import { readFile } from '@/lib/firebaseStorageUtils';

export async function POST(req: Request) {
    try {
        const { userId, documentName, mandatory, skipped } = await req.json();
        if (documentName == "") { // dummy document
            return new NextResponse(null, { status: 200 });
        }
        if (mandatory) {
            // add the document to the user data
            const userFile = await readFile(`progress/${userId}.json`, true, JSON.stringify({ skipped: [], mandatoryCompleted: [] }));
            if (!userFile) {
                throw new Error('User file not found');
            }
            const userProgress = JSON.parse(userFile);
            userProgress.mandatoryCompleted.push(documentName);
            const fileBlob = new Blob([JSON.stringify(userProgress)], { type: 'text/json' });
            await uploadBytes(ref(storage, `progress/${userId}.json`), fileBlob);

        } else {
            // add the document the users skipped docs
            if (skipped) {
                const userFile = await readFile(`progress/${userId}.json`, true, JSON.stringify({ skipped: [], mandatoryCompleted: [] }));
                if (!userFile) {
                    throw new Error('User file not found');
                }
                const userProgress = JSON.parse(userFile);
                userProgress.skipped.push(documentName);
                const fileBlob = new Blob([JSON.stringify(userProgress)], { type: 'text/json' });
                await uploadBytes(ref(storage, `progress/${userId}.json`), fileBlob);
            }

            // add the document to the global progress
            let completedFile = await readFile('completed_ids.csv');
            if (!completedFile) {
                completedFile = '';
            }
            console.log("File content: '"+completedFile+"'");
            const fileBlob = new Blob([completedFile + documentName+'\n'], { type: 'text/csv' });
            await uploadBytes(ref(storage, 'completed_ids.csv'), fileBlob)
        }
        return new NextResponse(null, { status: 200 });
    } catch (error) {
        console.error('Error marking document as completed:', error);
        return new NextResponse(null, { status: 500 });
    }
} 