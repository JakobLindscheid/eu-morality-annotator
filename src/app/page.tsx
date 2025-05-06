'use client';

import React, { useState, useEffect } from 'react';
import { userWhitelist } from '@/lib/userWhitelist';
import { getEuLawDocument, EuLawDocument } from '@/services/eu-law-document-service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast"
import {  
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Checkbox } from "@/components/ui/checkbox"

const groupedMoralFoundations = [
    [
        { id: 'care', name: 'Care' },
        { id: 'harm', name: 'Harm' },
    ],
    [
        { id: 'fairness', name: 'Fairness' },
        { id: 'cheating', name: 'Cheating' },
    ],
    [
        { id: 'loyalty', name: 'Loyalty' },
        { id: 'betrayal', name: 'Betrayal' },
    ],
    [
        { id: 'authority', name: 'Authority' },
        { id: 'subversion', name: 'Subversion' },
    ],
    [
        { id: 'sanctity', name: 'Sanctity' },
        { id: 'degradation', name: 'Degradation' },
    ],
]
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

interface AnnotationData {
  [foundationId: string]: boolean;
}

export default function Home() {
  const [document, setDocument] = useState<EuLawDocument | null>(null);
  const [annotation, setAnnotation] = useState<AnnotationData>({});
  const [userId, setUserId] = useState<string | null>(null);
  const [login, setLogin] = useState(false);
  const { toast } = useToast()
  const [documentId, setDocumentId] = useState<number>(1);

  useEffect(() => {
    const fetchDocument = async () => {
      const doc = await getEuLawDocument(documentId.toString());
        setDocument(doc);
    };

    fetchDocument();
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
      if (userWhitelist.includes(userId)) {
        setLogin(true);
        toast({
          title: "Login successful!",
          description: `Logged in as ${userId}.`,
        })
      } else {
        toast({
          title: "Invalid User",
          description: `You are not in the user whitelist.`,
          variant: "destructive",
        })
      }
    }
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      handleLogin();
    }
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
    const loadNextDocument = async () => {
        setDocumentId(prev => prev + 1); // Increment document ID before loading
        await getEuLawDocument((documentId+1).toString()).then((doc) => {
        setDocument(doc);
      });
    }
  const saveAnnotation = async () => {

    await postAnnotation({ userId, documentId, annotation });
    toast({
      title: "Annotation Saved!",
      description: `Annotation saved for document ${documentId}.`,
    })

    console.log('Saving annotation:', {
      documentId,
      userId,
      annotation,
    });

    await loadNextDocument();
    setAnnotation({}); // Reset annotation

  };
    const skipDocument = async () => {
        console.log('Skipping document:', {documentId});

        await loadNextDocument();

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
              onKeyDown={handleKeyDown}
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
        <h1 className="text-lg font-semibold">EU Morality Annotation</h1>
        <p>User: {userId}</p>
      </header>
      <Accordion type="single" collapsible defaultValue="instructions" className="px-6 py-4">
        <AccordionItem value="instructions" >
          <AccordionTrigger><h2 className="text-2xl font-bold">Instructions</h2></AccordionTrigger>
          <AccordionContent>
            <div className="flex space-x-6">
              <div className="w-1/2">
                <p>
                  <b>Objective</b>: Annotate each EU law document with the
                  relevant moral foundations that apply.
                </p>
                <p className="mt-2">
                  <b>Moral Foundations</b>: Below are the moral foundations for
                  this annotation project:
                </p>
                <ul className="list-disc list-inside mt-2">
                  <li>
                    <b>Care</b>: Concern for the well-being of others,
                    particularly vulnerable individuals.
                  </li>
                  <li>
                    <b>Harm</b>: Actions that cause physical or psychological
                    damage.
                  </li>
                  <li>
                    <b>Fairness</b>: Equitable distribution of resources,
                    opportunities, and responsibilities.
                  </li>
                  <li>
                    <b>Cheating</b>: Deceptive practices or behaviors to gain
                    unfair advantages.
                  </li>
                  <li>
                    <b>Loyalty</b>: Allegiance to a group, community, or nation.
                  </li>
                  <li>
                    <b>Betrayal</b>: Actions that break trust or violate group
                    expectations.
                  </li>
                  <li>
                    <b>Authority</b>: Respect for hierarchical structures and
                    legitimate leadership.
                  </li>
                  <li>
                    <b>Subversion</b>: Attempts to undermine or challenge
                    authority.
                  </li>
                  <li>
                    <b>Sanctity</b>: Beliefs about purity, divinity, and the
                    sacredness of certain entities.
                  </li>
                  <li>
                    <b>Degradation</b>: Actions or objects considered impure,
                    disgusting, or defiling.
                  </li>
                </ul>
              </div>
              <div className="w-1/2">
                <p className="mt-2">
                  <b>Annotation Process</b>:
                </p>
                <ul className="list-decimal list-inside mt-2">
                  <li>Read the document.</li>
                  <li>
                    Identify words, phrases, or sentences that relate to the
                    moral foundations described above.
                  </li>
                  <li>
                    Select the checkboxes corresponding to the relevant moral
                    foundations.
                  </li>
                  <li>
                    Click 'Save Annotation' to save your annotation and move to
                    the next document.
                  </li>
                </ul>
                <p className="mt-2">
                  <b>Additional Notes</b>:
                </p>
                <ul className="list-disc list-inside mt-2">
                <li>When in doubt, use your best judgment.</li>
                <li>It's okay if you disagree with others' annotations.</li>
                <li>Do not hesitate to use the same moral foundations multiple times.</li>
                <li>Feel free to select multiple foundations if you consider them relevant.</li>
                <li>You can also deselect a foundation if you do not consider it relevant anymore.</li>
            </ul>
        </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <main className="flex flex-grow p-6 space-x-6">
      {/* Document Information */}
      <Card className="w-1/4">
      <CardHeader>
          <CardTitle>Weak Labels</CardTitle>
          </CardHeader>
          <CardContent className='space-y-2'>
            <Table>
              <TableBody>
                <TableRow>
                  <TableCell className="font-medium"><b>Care/Harm</b></TableCell>
                  <TableCell>{document?.care_p !== null && document?.care_p !== undefined ? (document.care_p * 100).toFixed(2) + '%' : 'N/A'}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium"><b>Fairness/Cheating</b></TableCell>
                  <TableCell>{document?.fairness_p !== null && document?.fairness_p !== undefined ? (document.fairness_p * 100).toFixed(2) + '%' : 'N/A'}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium"><b>Loyalty/Betrayal</b></TableCell>
                  <TableCell>{document?.loyalty_p !== null && document?.loyalty_p !== undefined ? (document.loyalty_p * 100).toFixed(2) + '%' : 'N/A'}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium"><b>Authority/Subversion</b></TableCell>
                  <TableCell>{document?.authority_p !== null && document?.authority_p !== undefined ? (document.authority_p * 100).toFixed(2) + '%' : 'N/A'}</TableCell>
                </TableRow>
                <TableRow>
                  <TableCell className="font-medium"><b>Sanctity/Degradation</b></TableCell>
                  <TableCell>{document?.sanctity_p !== null && document?.sanctity_p !== undefined ? (document.sanctity_p * 100).toFixed(2) + '%' : 'N/A'}</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </CardContent>
      </Card>
        
        {/* Document Display */}
        <Card className="w-1/2">
          <CardHeader>
            <CardTitle>Document</CardTitle>
          </CardHeader>
          <CardContent className="max-h-[800px] overflow-y-auto">
            {document?.content.split('\n').map((line, index) => {
                const renderedLine = line.split(' ').map((word, wordIndex) => {
                    const match = word.match(/^<b>(.+)<\/b>$/i);
                    if (match) {
                        return <b key={wordIndex}>{match[1]} </b>;
                    }
                    return <span key={wordIndex}>{word} </span>;
                });

                return (
                    <p
                        key={index}
                        className="mb-2" // Add margin bottom for space between paragraphs
                    >
                        {renderedLine}
                    </p>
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
          <CardContent className="space-y-4">
            {groupedMoralFoundations.map((group, groupIndex) => (
              <div key={groupIndex}>
                {group.map((foundation) => (
                  <div
                    key={foundation.id}
                    className="flex items-center space-x-2 mb-1"
                  >
                    <Checkbox
                      id={foundation.id}
                      checked={annotation[foundation.id] || false}
                      onCheckedChange={(checked) => {
                        handleAnnotation(foundation.id);
                      }}
                    />
                    <label htmlFor={foundation.id} className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">{foundation.name}</label>
                  </div>
                ))}
              </div>
            ))}
              <div className='flex flex-col space-y-2'>
                <Button onClick={saveAnnotation}>Save Annotation</Button>
                <Button onClick={skipDocument} variant='outline'>Skip</Button>
              </div>            
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

