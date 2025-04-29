'use client';

import React, { useState, useEffect } from 'react';
import { getEuLawDocument, EuLawDocument } from '@/services/eu-law-document-service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast"
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Checkbox } from "@/components/ui/checkbox"

const moralFoundations = [
  { id: 'care', name: 'Care' },
  { id: 'harm', name: 'Harm' },
  { id: 'fairness', name: 'Fairness' },
  { id: 'cheating', name: 'Cheating' },
  { id: 'loyalty', name: 'Loyalty' },
  { id: 'betrayal', name: 'Betrayal' },
  { id: 'authority', name: 'Authority' },
  { id: 'subversion', name: 'Subversion' },
  { id: 'sanctity', name: 'Sanctity' },
  { id: 'degradation', name: 'Degradation' },
];

interface AnnotationData {
  [foundationId: string]: boolean;
}

export default function Home() {
  const [document, setDocument] = useState<EuLawDocument | null>(null);
  const [annotation, setAnnotation] = useState<AnnotationData>({});
  const [userId, setUserId] = useState<string | null>(null);
  const [login, setLogin] = useState(false);
  const { toast } = useToast()
  const [highlightData, setHighlightData] = useState<string[][]>([]);
  const [documentId, setDocumentId] = useState<number>(1);

  useEffect(() => {
    const fetchDocument = async () => {
      const doc = await getEuLawDocument(documentId.toString());
      setDocument(doc);
    };

    fetchDocument();

    // Simulate receiving highlight data.  Replace this with API call.
    setHighlightData([
      ['care', 'compassion'],
      ['harm', 'suffering'],
    ]);
  }, [documentId]);

  const handleAnnotation = (foundation: string) => {
    setAnnotation(prev => {
      return {
        ...prev,
        [foundation]: !prev[foundation]
      };
    });
  };

  const handleLogin = () => {
    if (userId) {
      setLogin(true);
      toast({
        title: "Login successful!",
        description: `Logged in as ${userId}.`,
      })
    }
  };

  const isWordHighlighted = (word: string, highlightWords: string[]) => {
    return highlightWords.includes(word);
  };

  const postAnnotation = async (data: any) => {
    try {
      const response = await fetch('/api/save-annotation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      console.log('Data saved to cloud:', data);
    } catch (error) {
      console.error('Error saving annotation:', error);
    }
  };

  const saveAnnotation = async () => {
    console.log('Saving annotation:', {
      documentId,
      userId,
      annotation,
    });
    await postAnnotation({ userId, documentId, annotation });
      toast({
      title: "Annotation Saved!",
      description: `Annotation saved for document ${documentId}.`,
    })
    setDocumentId(prev => prev + 1); // Load next document
    setAnnotation({}); // Reset annotation
  };

  if (!login) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-background">
        <Card className="w-96">
          <CardHeader>
            <CardTitle>Login</CardTitle>
            <CardDescription>Enter User ID</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col space-y-4">
            <Input
              type="text"
              placeholder="User ID"
              value={userId || ''}
              onChange={(e) => setUserId(e.target.value)}
            />
            <Button onClick={handleLogin}>Log In</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <header className="px-6 py-4 bg-secondary border-b">
        <h1 className="text-lg font-semibold">Ethical Annotator</h1>
        <p>User: {userId}</p>
      </header>
      <main className="flex flex-grow p-6 space-x-6">
        {/* Document Display */}
        <Card className="w-3/4">
          <CardHeader>
            <CardTitle>{document?.title}</CardTitle>
          </CardHeader>
          <CardContent>
            {document?.content.split(' ').map((word, index) => {
              const highlightedIndex = index % highlightData.length;
              const highlightedWords = highlightData[highlightedIndex];
              const isHighlighted = isWordHighlighted(word, highlightedWords);
              return (
                <span
                  key={index}
                  className={`${
                    isHighlighted ? 'bg-teal-200' : ''
                  } ${Object.values(annotation).some(value => value) ? 'font-semibold' : ''}`}
                >
                  {word}{' '}
                </span>
              );
            })}
          </CardContent>
        </Card>

        {/* Annotation Tools */}
        <Card className="w-1/4">
          <CardHeader>
            <CardTitle>Annotation</CardTitle>
            <CardDescription>Select moral foundations</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col space-y-4">
            {moralFoundations.map(foundation => (
              <div key={foundation.id} className="flex items-center space-x-2">
                <Checkbox
                  id={foundation.id}
                  checked={annotation[foundation.id] || false}
                  onCheckedChange={(checked) => {
                    handleAnnotation(foundation.id);
                  }}
                />
                <label
                  htmlFor={foundation.id}
                  className="
                    text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70
                  "
                >
                  {foundation.name}
                </label>
              </div>
            ))}
            <Button onClick={saveAnnotation}>Save Annotation</Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

