'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Volume2, Mic, Check, HelpCircle } from 'lucide-react';
import { useFirestore, errorEmitter, FirestorePermissionError } from '@/firebase';
import { addDoc, collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { generateStudentProfileRiskReport } from '@/ai/flows/generate-student-profile-risk-report';
import { textToSpeech } from '@/ai/flows/text-to-speech';

export default function ChildPage() {
  const { user } = useAuth();
  const firestore = useFirestore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [sessionStarted, setSessionStarted] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [errors, setErrors] = useState(0);
  const [startTime, setStartTime] = useState(0);
  const [totalResponseTime, setTotalResponseTime] = useState(0);

  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const [isRecording, setIsRecording] = useState(false);
  const recognitionRef = useRef<any>(null);
  
  const currentLetter = "क";

  useEffect(() => {
    // Check if window is defined (we are on the client)
    if (typeof window === 'undefined') return;

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        const recognition = recognitionRef.current;
        recognition.continuous = false;
        recognition.lang = 'hi-IN';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onresult = (event: any) => {
            const currentTranscript = event.results[0][0].transcript;
            if (currentTranscript.trim() === currentLetter) {
                toast({ title: "Correct!", description: `You said "${currentTranscript}"` });
                handleInteraction(false);
            } else {
                toast({ variant: 'destructive', title: "Try Again!", description: `You said "${currentTranscript}", but the letter is "${currentLetter}"` });
                handleInteraction(true);
            }
            setIsRecording(false);
        };

        recognition.onerror = (event: any) => {
            console.error('Speech recognition error', event.error);
            let description = 'An error occurred during speech recognition.';
            if (event.error === 'not-allowed' || event.error === 'permission-denied') {
                description = 'Microphone access denied. Please allow microphone access in your browser settings.';
            } else if (event.error === 'no-speech') {
                description = 'No speech was detected. Please try again.';
            }
            toast({
                variant: 'destructive',
                title: 'Recognition Error',
                description: description,
            });
            setIsRecording(false);
        };
        
        recognition.onend = () => {
            if (isRecording) {
                setIsRecording(false);
            }
        };
    }
  }, []); // Run only once on mount.


  useEffect(() => {
    if (audioUrl && audioRef.current) {
        audioRef.current.play().catch(e => console.error("Error playing audio", e));
    }
  }, [audioUrl]);

  const handleHearSound = async () => {
    setIsSpeaking(true);
    try {
        const response = await textToSpeech(currentLetter);
        setAudioUrl(response.media);
    } catch (error) {
        console.error("Error generating speech", error);
        toast({
            variant: 'destructive',
            title: 'Oops!',
            description: 'Could not generate audio for the letter.',
        });
    } finally {
        setIsSpeaking(false);
    }
  };

  const handleSpeak = () => {
    if (!recognitionRef.current) {
        toast({
            variant: 'destructive',
            title: 'Not Supported',
            description: 'Speech recognition is not supported in your browser.',
        });
        return;
    }
    if (isRecording) {
        recognitionRef.current.stop();
        setIsRecording(false);
        return;
    }
    setIsRecording(true);
    recognitionRef.current.start();
  };

  const startSession = () => {
    setSessionStarted(true);
    setAttempts(0);
    setErrors(0);
    setTotalResponseTime(0);
    setStartTime(Date.now());
  };

  const handleInteraction = (isError: boolean) => {
    if (!sessionStarted) return;
    const responseTime = Date.now() - startTime;
    setTotalResponseTime(prev => prev + responseTime);
    setAttempts(prev => prev + 1);
    if (isError) {
      setErrors(prev => prev + 1);
    }
    // In a real app, you would move to the next letter here.
    setStartTime(Date.now());
  };

  const handleFinishSession = async () => {
    if (!user || !firestore) return;
    setLoading(true);

    const avgLatency = attempts > 0 ? (totalResponseTime / attempts) / 1000 : 0;
    const phonemeScore = attempts > 0 ? (attempts - errors) / attempts : 0;

    const sessionData = {
      uid: user.uid,
      errors,
      avgLatency: parseFloat(avgLatency.toFixed(2)),
      phonemeScore: parseFloat(phonemeScore.toFixed(2)),
    };
    
    try {
      const sessionWithTimestamp = {
          ...sessionData,
          createdAt: serverTimestamp(),
      };
      
      const sessionsCollection = collection(firestore, 'sessions');
      const sessionRef = await addDoc(sessionsCollection, sessionWithTimestamp)
        .catch((serverError) => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: sessionsCollection.path,
                operation: 'create',
                requestResourceData: sessionWithTimestamp,
            }));
            throw serverError; // Re-throw to be caught by outer try/catch
        });
      
      const reportInput = {
          uid: sessionData.uid,
          errors: sessionData.errors,
          avgLatency: sessionData.avgLatency,
          phonemeScore: sessionData.phonemeScore,
      };

      const report = await generateStudentProfileRiskReport(reportInput);

      const reportWithTimestamp = {
          ...report,
          studentId: sessionData.uid,
          createdAt: serverTimestamp(),
          sessionId: sessionRef.id,
      }
      
      const reportDocRef = doc(firestore, 'reports', sessionData.uid);
      await setDoc(reportDocRef, reportWithTimestamp, { merge: true })
        .catch(serverError => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: reportDocRef.path,
                operation: 'update', // Using merge, so it's an update/create
                requestResourceData: reportWithTimestamp,
            }));
            throw serverError;
        });
      
      toast({
        title: "Session complete!",
        description: "Your progress has been saved.",
      });
      setSessionStarted(false);
    } catch (error) {
      console.error("Error finishing session", error)
      toast({
        variant: 'destructive',
        title: "Oh no!",
        description: "Could not save your session. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const welcomeMessage = useMemo(() => {
    return user?.displayName ? `Hi ${user.displayName.split(' ')[0]}, I’m Mitra 👋` : "Hi there, I'm Mitra 👋";
  }, [user]);

  return (
    <div className="container mx-auto flex h-full flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl text-center">
        <h1 className="mb-8 text-3xl font-bold font-headline">{welcomeMessage}</h1>

        {!sessionStarted ? (
            <Card className="flex flex-col items-center justify-center p-8">
                <CardTitle className="mb-4 text-2xl">Ready to learn?</CardTitle>
                <CardContent>
                    <p className="text-muted-foreground">Click the button below to start your session.</p>
                </CardContent>
                <CardFooter>
                    <Button size="lg" onClick={startSession}>Start Session</Button>
                </CardFooter>
            </Card>
        ) : (
            <Card className="text-center">
            <CardHeader>
                <CardTitle>What letter is this?</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center">
                <div className="mb-8 flex h-64 w-64 items-center justify-center rounded-2xl bg-card shadow-2xl">
                <span className="text-9xl font-bold text-primary">{currentLetter}</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                <Button variant="outline" size="lg" onClick={handleHearSound} disabled={isSpeaking}>
                    {isSpeaking ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Volume2 className="mr-2"/>} Hear Sound
                </Button>
                <Button variant="outline" size="lg" onClick={handleSpeak} disabled={isSpeaking}>
                    {isRecording ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Mic className="mr-2"/>} {isRecording ? 'Stop' : 'Speak'}
                </Button>
                <Button variant="secondary" size="lg" className="bg-green-100 text-green-800 hover:bg-green-200" onClick={() => handleInteraction(false)}><Check className="mr-2"/> I Got It</Button>
                <Button variant="secondary" size="lg" className="bg-red-100 text-red-800 hover:bg-red-200" onClick={() => handleInteraction(true)}><HelpCircle className="mr-2"/> I'm Stuck</Button>
                </div>
            </CardContent>
            <CardFooter>
                <Button size="lg" className="w-full" onClick={handleFinishSession} disabled={loading}>
                    {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                    Finish Session
                </Button>
            </CardFooter>
            </Card>
        )}
      </div>
      <audio ref={audioRef} src={audioUrl || ''} />
    </div>
  );
}
