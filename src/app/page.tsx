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
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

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
const documentTypes = {
  "treaty": "Treaty",
	"regulation": "Regulation",
	"regulation_implementing": "Implementing Regulation",
	"decision": "Decision",
	"decision_implementing": "Implementing Decision",
	"agreement_international": "International Agreement",
	"act_preparatory": "Preparatory Act"
}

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
  const [documentName, setDocumentName] = useState<string>("");

  useEffect(() => {
    const fetchDocument = async () => {
      const doc = await getEuLawDocument(documentId.toString());
        setDocumentName(doc.id);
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
          setDocumentName(doc.id);
          setDocument(doc);
      });
    }
  const saveAnnotation = async () => {

    await postAnnotation({ userId, documentName, annotation });
    toast({
      title: "Annotation Saved!",
      description: `Annotation saved for document ${documentName}.`,
    })

    console.log('Saving annotation:', {
      documentName,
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
                  moral foundations that are expressed by the document.
                </p>
                <p className="mt-2">
                  <b>Moral Foundations Theory (MFT)</b> suggests that human morality 
                  is rooted in several innate psychological systems, which have 
                  developed in humans because of evolutionary advantages, mostly in 
                  creating a functioning society. You can find more information about 
                  MFT at <a href="https://moralfoundations.org/" className="text-blue-500 underline">https://moralfoundations.org/</a>.
                </p>
                <p className="mt-2">
                  For this annotation task, we are interested in the original five 
                  moral foundations, which always come in pairs including a virtue and a vice:
                </p>
                <ul className="list-disc list-inside mt-2">
                  <li>
                    <b>Care</b>: Concern for the well-being of others,
                    particularly vulnerable individuals.
                  </li>
                  <li>
                    <b>Harm</b>: Actions or intentions to cause physical or psychological
                    damage.
                  </li>
                </ul>
                <ul className="list-disc list-inside mt-2">
                  <li>
                    <b>Fairness</b>: Equitable distribution of resources,
                    opportunities, and responsibilities.
                  </li>
                  <li>
                    <b>Cheating</b>: Deceptive practices or behaviors to gain
                    unfair advantages.
                  </li>
                </ul>
                <ul className="list-disc list-inside mt-2">
                  <li>
                    <b>Loyalty</b>: Allegiance to a group, community, or nation.
                  </li>
                  <li>
                    <b>Betrayal</b>: Actions or intentions to break trust or violate group
                    expectations.
                  </li>
                </ul>
                <ul className="list-disc list-inside mt-2">
                  <li>
                    <b>Authority</b>: Respect for hierarchical structures and
                    legitimate leadership.
                  </li>
                  <li>
                    <b>Subversion</b>: Attempts to undermine or challenge
                    authority.
                  </li>
                </ul>
                <ul className="list-disc list-inside mt-2">
                  <li>
                    <b>Sanctity</b>: Beliefs about purity, divinity, and the
                    sacredness of certain entities.
                  </li>
                  <li>
                    <b>Degradation</b>: Actions or objects considered impure,
                    contaminated or disgusting.
                  </li>
                </ul>
              </div>
              <div className="w-1/2">
                <p className="mt-2">
                  <b>Additional Notes</b>
                </p>
                <ul className="list-disc list-inside mt-2">
                  <li>After selecting the respective labels, please click the 
                    'Save Annotation' button.</li>
                  <li>Each document can express multiple moral foundations, 
                    even contrary ones like care and harm. Especially long 
                    documents can cover a lot of different aspects.</li>
                  <li>A document can also express no moral foundation at all. 
                    In that case please click the save button without selecting 
                    any labels.</li>
                  <li>If you do not want to label a certain document, click 
                    the 'Skip' button. Nothing will be saved 
                    in this case. This is different from saving without selecting 
                    any labels. Please use also this option when the document is broken in some way.</li>
                </ul>
                <p className="mt-2">
                  <b>Annotation help</b>
                </p>
                <ul className="list-disc list-inside mt-2">
                  <p> To make the annotation work a bit easier, we have used a 
                  dictionary-based method to compute probabilities that a
                  document expresses each moral foundation. You can see these 
                  values on the left of the document.
                  </p>
                  <p> Please note that we expect these probabilities to be wrong 
                    in many cases as they are based on individual words that are 
                    also highlighted in the text. However the meaning of certain
                    words depends on the context they are used in and especially 
                    EU documents can use words outside of their everyday context.
                    For example there are documents discussing the trade of 'oilseed rape',
                    which is not a moral topic at all, but the dictionary detects 'rape'
                    as an extremely moral term.
                  </p>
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
          <CardTitle>Annotation help</CardTitle>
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
        <CardHeader>
          <CardTitle>Document Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <ul className="list-disc list-inside mt-2">
            <li><b>Document ID:</b></li>
            <li className="ml-4">{document?.id}</li>
            <li><b>Document Type:</b></li>
            <li className="ml-4">{documentTypes[document?.type] || document?.type}</li>
            <li><b>Document Subjects:</b></li>
            {document?.subjects.split("|").map((subject, index) => {
              return <li className="ml-4" key={index}>{subject}</li>
            })}
          </ul>
        </CardContent>
      </Card>
        
        {/* Document Display */}
        <Card className="w-1/2">
          <CardHeader>
            <CardTitle>Document</CardTitle>
          </CardHeader>
          <CardContent className="max-h-[800px] overflow-y-auto">
            {document?.content.split('\n').map((line, index) => {
                const renderedLine = line.split('</b>').map((word, wordIndex) => {
                  return (
                  <span key={wordIndex}>
                    {word.split('<b>')[0]}
                    <b>{word.split('<b>')[1]}</b>
                  </span>
                )});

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

