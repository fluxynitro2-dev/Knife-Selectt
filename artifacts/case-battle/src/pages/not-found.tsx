import { Link } from "wouter";
import { AlertCircle } from "lucide-react";
import { CartoonyButton } from "@/components/ui/CartoonyButton";

export default function NotFound() {
  return (
    <div className="min-h-[calc(100vh-80px)] w-full flex items-center justify-center p-4">
      <div className="bg-card border-4 border-border rounded-3xl p-10 cartoony-shadow flex flex-col items-center max-w-md text-center">
        <div className="w-24 h-24 bg-destructive/20 rounded-full flex items-center justify-center mb-6">
          <AlertCircle className="h-12 w-12 text-destructive" />
        </div>
        <h1 className="text-6xl font-display text-white text-stroke-md mb-4">404</h1>
        <h2 className="text-2xl font-bold text-muted-foreground mb-8">Page Not Found</h2>
        <p className="text-muted-foreground mb-8 font-bold">
          The page you are looking for doesn't exist or has been moved to another case.
        </p>
        <Link href="/">
          <CartoonyButton variant="primary" size="lg">
            BACK TO HOME
          </CartoonyButton>
        </Link>
      </div>
    </div>
  );
}
