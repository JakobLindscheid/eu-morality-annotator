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
  [foundationId: string]: string[];
}

export default function Home() {
  const [document, setDocument] = useState<EuLawDocument | null>(null);
  const [annotation, setAnnotation] = useState<AnnotationData>({});
  const [userId, setUserId] = useState<string | null>(null);
  const [login, setLogin] = useState(false);
  const { toast } = useToast()
  const [highlightData, setHighlightData] = useState<AnnotationData>({});

  useEffect(() => {
    const fetchDocument = async () => {
      const doc = await getEuLawDocument('1');
      setDocument(doc);
    };

    fetchDocument();

    // Simulate receiving highlight data.  Replace this with API call.
    setHighlightData({
      care: ['care', 'compassion'],
      harm: ['harm', 'suffering'],
    });
  }, []);

  const handleAnnotation = (foundation: string) => {
    setAnnotation(prev => {
      return {
        ...prev,
        [foundation]: [(prev[foundation] || []).length > 0 ? '' : 'annotated']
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

  const isWordHighlighted = (word: string, foundation: string) => {
    return highlightData[foundation]?.includes(word);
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
              const highlightedFoundations = Object.keys(highlightData).filter(foundation =>
                isWordHighlighted(word, foundation)
              );
              const isAnnotated = Object.keys(annotation).some(foundation => annotation[foundation].length > 0);
              const annotatedClass = isAnnotated ? 'font-semibold' : '';
              return (
                <span
                  key={index}
                  className={`${
                    highlightedFoundations.length > 0 ? 'bg-teal-200' : ''
                  } ${annotatedClass}`}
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
            <TooltipProvider>
            {moralFoundations.map(foundation => (
                <Tooltip key={foundation.id}>
                  <TooltipTrigger asChild>
                    <Button
                      variant="secondary"
                      onClick={() => handleAnnotation(foundation.id)}
                      className="flex items-center justify-start gap-2"
                    >
                      {foundation.name} {annotation[foundation.id] ? '✓' : ''}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    Mark document as {foundation.name}
                  </TooltipContent>
                </Tooltip>
            ))}
             </TooltipProvider>
            <Button onClick={() => console.log(annotation)}>Save Annotation</Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
