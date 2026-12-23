import { Link } from 'react-router-dom';
import { FileQuestion } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-5">
          <FileQuestion className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-2xl font-bold text-foreground text-balance mb-2">Page not found</h1>
        <p className="text-sm text-muted-foreground text-pretty mb-6">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/">
          <Button className="bg-primary text-primary-foreground hover:brightness-110">Back to home</Button>
        </Link>
      </div>
    </div>
  );
}
