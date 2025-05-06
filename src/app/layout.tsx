
import type {Metadata} from 'next';
import {Geist, Geist_Mono} from 'next/font/google';
import { initializeApp } from 'firebase/app';
import { getStorage } from 'firebase/storage';
import './globals.css';
import { Toaster } from "@/components/ui/toaster"

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const firebaseConfig = {

};
const app = initializeApp(firebaseConfig);
export const storage = getStorage(app);

export const metadata: Metadata = {
  title: 'EU Morality Annotation',
  description: 'EU Morality Annotation',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
