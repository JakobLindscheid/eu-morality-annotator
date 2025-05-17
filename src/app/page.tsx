'use client';

import React, { useState, useEffect } from 'react';
import { getEuLawDocument, EuLawDocument } from '@/services/eu-law-document-service';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from "@/hooks/use-toast"
import { Checkbox } from "@/components/ui/checkbox"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Loader2 } from 'lucide-react';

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
  const [documentName, setDocumentName] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [progress, setProgress] = useState<number>(0);

  const handleAnnotation = (foundation: string) => {
    setAnnotation(prev => {
      return {
        ...prev,
        [foundation]: !prev[foundation]
      };
    });
  };

  const handleLogin = async () => {
    if (userId) {
      setLoading(true);
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({userId: userId}),
      });
      if (response.ok) {
        setLogin(true);
        toast({
          title: "Login successful!",
          description: `Logged in as ${userId}.`,
        })
        setLoading(false);
        loadNextDocument();
        const progressResponse = await fetch(`/api/get-progress/${userId}`);
        if (!progressResponse.ok) {
          throw new Error(`HTTP error! status: ${progressResponse.status}`);
        }
        const progressData = await progressResponse.json();
        setProgress(progressData.progress);

      } else {
        toast({
          title: "Invalid User",
          description: `You are not in the user whitelist.`,
          variant: "destructive",
        })
        setLoading(false);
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
      } else {
        const data = await response.json();
        setProgress(data.progress);
      }
    } catch (error) {
      console.error('Error saving annotation:', error);
    }
  };

  const markDocumentCompleted = async (data: any) => {
    try {
      const response = await fetch('/api/mark-completed', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
    } catch (error) {
      console.error('Error marking document as completed:', error);
    }
  };

  const loadNextDocument = async (skipped=false) => {
    if (userId) {
      setLoading(true);
      await markDocumentCompleted({ userId, documentName, mandatory: document?.mandatory, skipped })
      await getEuLawDocument(userId).then((doc) => {
        setDocumentName(doc.id);
        setDocument(doc);
      });
      setLoading(false);
    }
  }
  const saveAnnotation = async () => {

    setLoading(true);
    console.log('Saving annotation:', {
      documentName,
      userId,
      annotation,
    });
    await postAnnotation({ userId, documentName, annotation });
    
    setLoading(false);
    await loadNextDocument();
    toast({
      title: "Annotation Saved!",
      description: `Annotation saved for document ${documentName}.`,
    })
    setAnnotation({}); // Reset annotation

  };

  const skipDocument = async () => {
    console.log('Skipping document:', { documentName });

    await loadNextDocument(true);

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
            {(loading)? (
              <div className="flex justify-center items-center h-12">
                <Loader2 className="h-12 w-12 animate-spin" />
              </div>
            ) : (
              <Button onClick={handleLogin}>Log In</Button>
            )}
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
                <p className="mt-4">
                  <b>Moral Foundations Theory (MFT)</b> suggests that human morality
                  is rooted in several innate psychological systems, which have
                  developed in humans because of evolutionary advantages, mostly in
                  creating a functioning society. You can find more information about
                  MFT at <a href="https://moralfoundations.org/" target="_blank" className="text-blue-500 underline">https://moralfoundations.org/</a>.
                </p>
                <p>
                  For this annotation task, we are interested in the original five
                  moral foundations, which always come in pairs including a virtue and a vice:
                </p>
                <ul className="list-disc list-inside mt-2">
                  <li>
                    <b>Care</b>: Concern for the physical and emotional well-being of others, particularly vulnerable individuals.
                    <p className="ml-6">Examples: Crying when seeing others suffering; Helping people in an accident.</p>
                  </li>
                  <li>
                    <b>Harm</b>: Actions or intentions to cause physical or psychological damage to people or animals.
                    <p className="ml-6">Examples: Hitting someone; Not stopping to help an injured person.</p>
                  </li>
                </ul>
                <ul className="list-disc list-inside mt-4">
                  <li>
                    <b>Fairness</b>: Distribution of resources, opportunities, and responsibilities in an equal or proportional way as well as
                    punishing wrongdoers in a way that is accepted by society.
                    <p className="ml-6">Examples: Ensuring equal success opportunities; Demanding a severe penalty for a murderer.</p>
                  </li>
                  <li>
                    <b>Cheating</b>: Unequal or unproportional distribution of resources and opportunities; dishonesty, favoritism and unfair punishments (too severe/mild).
                    <p className="ml-6">Examples: Breaking a promise; Two people earning a different salary for the same job.</p>
                  </li>
                </ul>
                <ul className="list-disc list-inside mt-4">
                  <li>
                    <b>Loyalty</b>: Allegiance to a group (e.g. nation, team, race) even at cost to the self as well as being biased against outgroups.
                    <p className="ml-6">Examples: Wearing clothes with the logo of your team; Going to war for your country.</p>
                  </li>
                  <li>
                    <b>Betrayal</b>: Actions or intentions to violate group expectations or to sacrifice group interests in favor of the individual.
                    <p className="ml-6">Examples: Selling company secrets to a competitor; Leaving a sports team.</p>
                  </li>
                </ul>
                <ul className="list-disc list-inside mt-4">
                  <li>
                    <b>Authority</b>: Respect for hierarchical structures, legitimate leadership, social norms and traditional customs.
                    <p className="ml-6">Examples: Following the orders of leaders; Covering your head when entering a religious building.</p>
                  </li>
                  <li>
                    <b>Subversion</b>: Attempts to undermine or challenge traditions, legitimate leaders or the power of any group the person belongs to.
                    <p className="ml-6">Examples: Protesting against the government; Opposing arranged marriage.</p>
                  </li>
                </ul>
                <ul className="list-disc list-inside mt-4">
                  <li>
                    <b>Sanctity</b>: Beliefs about purity, divinity, and the sacredness of certain entities.
                    <p className="ml-6">Examples: Going to church every Sunday; Caring for your hygiene.</p>
                  </li>
                  <li>
                    <b>Degradation</b>: Actions or objects considered impure, contaminated or disgusting.
                    <p className="ml-6">Examples: Burning bibles; Rape; General feeling of disgust towards illness or excrements.</p>
                  </li>
                </ul>
              </div>
              <div className="w-1/2">
                <p>
                  <b>Annotation Process</b>
                </p>
                <ul className="list-disc list-inside">
                  <li>Please read the shown document and select the moral foundations
                    on the right, if any of them are expressed by the text. You can also use 
                    the document's metadata on the left as context.</li>
                  <li>After selecting the respective labels, please click the
                    'Save Annotation' button.</li>
                  <li>If you do not want to label a certain document, click
                    the 'Skip' button. Nothing will be saved
                    in this case. This is different from saving without selecting
                    any labels. Please also use this option when the document is broken in some way.</li>
                  <li>The first 10 documents are the same for every annotator and cannot be skipped. 
                    After that, you will only see new unlabeled documents. Please complete at least 20 documents, 
                    but of course doing more is much appreciated!</li>
                </ul>
                <p className="mt-2">
                  <b>Annotation Help</b>
                </p>
                <ul className="list-disc list-inside">
                  <p> To make the annotation work a bit easier, we have used a
                    dictionary-based method to highlight some words in the text that
                    can be an indicator for certain moral foundations.
                  </p>
                  <p> Please note that the meaning of a single word depends on the
                    context it's used in, which is not accounted for in the highlighting
                    process. So highlighted words may also not have any moral meaning at all
                    and especially EU documents can use words outside of their everyday context.
                    For example there are documents discussing the trade of 'oilseed rape',
                    which is not a moral topic at all, but the dictionary detects 'rape'
                    as an extremely moral term.
                  </p>
                </ul>
                <p className="mt-2">
                  <b>Additional Notes</b>
                </p>
                <ul className="list-disc list-inside">
                  <li>Since the documents can be repetitive or long-winded, it is totally okay to skim over 
                    parts of the text, as long as you understand the general content.</li>
                  <li>According to Moral Foundations Theory we make moral judgements intuitively
                    rather than by thinking rationally. Your annotation decisions can follow the 
                    same principle. However, please only use information provided in the text and as 
                    little context knowledge as possible.</li>
                  <li>Since EU documents tend to be extremely long, we cut off the documents
                    after a certain length. While the shown texts should never end in the middle
                    of a sentence, please be aware that you usually do not see the whole document.</li>
                  <li>Each document can express multiple moral foundations,
                    even contrary ones like care and harm. Especially long
                    documents can cover a lot of different aspects.</li>
                  <li>A document can also express no moral foundation at all.
                    In that case please click the save button without selecting
                    any labels.</li>
                  <li>You can hide these instructions by clicking on the "Instructions" title.</li>
                </ul>
                <p className="mt-2">
                  <b>Data Permissions</b>
                </p>
                By taking part in this annotation task, you consent to your responses 
                being used for academic purposes. You also agree that your responses may be 
                shared publicly for academic use, with all personally identifiable information removed.
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>

      <main className="flex p-6 space-x-6 h-screen">
        {/* Document Information */}
        <Card className="w-1/4">
          <CardHeader>
            <CardTitle>Document Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-12 w-12 animate-spin" />
              </div>
            ) : (
              <ul className="list-disc list-inside mt-2">
                <li><b>Document ID:</b></li>
                <li className="ml-4">{document?.id}</li>
                <li><b>Published on:</b></li>
                <li className="ml-4">{document?.date}</li>
                <li><b>Document Type:</b></li>
                <li className="ml-4">{documentTypes[document?.type] || document?.type}</li>
                <li><b>Document Subjects:</b></li>
                {document?.subjects.split("|").map((subject, index) => {
                  return <li className="ml-4" key={index}>{subject}</li>
                })}
                {(userId == 'test')? (
                  <>
                  <li><b>Document Mandatory:</b></li>
                  <li className="ml-4">{document?.mandatory ? "Yes" : "No"}</li>
                  </>
                ) : (<></>)}
              </ul>
            )}
          </CardContent>
        </Card>

        {/* Document Display */}
        <Card className="w-1/2 max-h-screen overflow-y-auto">
          <CardHeader>
            <CardTitle>Document {progress+1}/20 {(progress>=20)?(<>&#127881;</>):(<></>)}</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <Loader2 className="h-12 w-12 animate-spin" />
              </div>
            ) : (
              document?.content.split('\n').map((line, index) => {
                const renderedLine = line.split('</b>').map((word, wordIndex) => {
                  return (
                    <span key={wordIndex}>
                      {word.split('<b>')[0]}
                      <b>{word.split('<b>')[1]}</b>
                    </span>
                  )
                });

                return (
                  <p
                    key={index}
                    className="mb-2" // Add margin bottom for space between paragraphs
                  >
                    {renderedLine}
                  </p>
                );
              }))}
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
            {(document?.id=="thank_you" || loading)? (<p></p>) : (
              <div className='flex flex-col space-y-2'>
                <Button onClick={saveAnnotation}>Save Annotation</Button>
                {(document?.mandatory && userId != 'test')? <p></p> : (
                  <Button onClick={skipDocument} variant='outline'>Skip</Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

