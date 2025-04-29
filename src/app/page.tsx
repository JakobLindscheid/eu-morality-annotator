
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
import { LucideIcon } from 'lucide-react';

const moralFoundations = [
  { id: 'care', name: 'Care', icon: null }, // Replace null with actual LucideIcon component
  { id: 'harm', name: 'Harm', icon: null },
  { id: 'fairness', name: 'Fairness', icon: null },
  { id: 'cheating', name: 'Cheating', icon: null },
  { id: 'loyalty', name: 'Loyalty', icon: null },
  { id: 'betrayal', name: 'Betrayal', icon: null },
  { id: 'authority', name: 'Authority', icon: null },
  { id: 'subversion', name: 'Subversion', icon: null },
  { id: 'sanctity', name: 'Sanctity', icon: null },
  { id: 'degradation', name: 'Degradation', icon: null },
];

export default function Home() {
  const [document, setDocument] = useState<EuLawDocument | null>(null);
  const [annotation, setAnnotation] = useState<{ [key: string]: string[] }>({});
  const [userId, setUserId] = useState<string | null>(null);
  const [login, setLogin] = useState(false);
  const { toast } = useToast()

  useEffect(() => {
    // Simulate fetching a document
    const fetchDocument = async () => {
      const doc = await getEuLawDocument('1');
      setDocument(doc);
    };

    fetchDocument();
  }, []);

  const handleAnnotation = (foundation: string, text: string) => {
    setAnnotation(prev => {
      const newHighlights = [...(prev[foundation] || []), text];
      return { ...prev, [foundation]: newHighlights };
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
              const highlighted = Object.keys(annotation).some(foundation =>
                annotation[foundation].includes(word)
              );
              return (
                <span
                  key={index}
                  className={highlighted ? 'bg-teal-200' : ''}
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
                      onClick={() => handleAnnotation(foundation.id, 'example')}
                      className="flex items-center justify-start gap-2"
                    >
                      {foundation.icon && <foundation.icon className="h-4 w-4" />}
                      {foundation.name}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    Annotate this word as {foundation.name}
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
