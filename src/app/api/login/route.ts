import { NextResponse } from 'next/server';
import { moralFoundations } from '@/lib/moralFoundations';
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from '@/app/layout';
import { readFile } from '@/lib/firebaseStorageUtils';

export async function POST(req: Request) {
    try {
        const { userId } = await req.json();
        const whitelistFile = await readFile('whitelist.csv');
        if (!whitelistFile) {
            throw new Error('Whitelist file not found.')
        }
        const whitelist = whitelistFile.split("\n").map((doc) => doc.trim());
        console.log(whitelist);
        if (whitelist.includes(userId)) {
            return NextResponse.json(
                {
                  message: 'Login successful!',
                },
                { status: 200 }
            )
        } else {
            return NextResponse.json(
                {
                  error: 'Invalid user.',
                },
                { status: 401 }
            )
        }

    } catch (error) {
        console.error("Error while logging in:", error);
        return NextResponse.json(
            {
              error: 'Failed to login.',
            },
            { status: 500 }
        );
    }
}