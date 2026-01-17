import { BookOpenText } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="flex items-center gap-2">
        <BookOpenText className="h-10 w-10 text-primary" />
        <h1 className="text-4xl font-bold font-headline text-primary">Akshar AI</h1>
      </div>
      <p className="mt-1 text-lg text-foreground/80">Every Child Can Read</p>
    </div>
  );
}
