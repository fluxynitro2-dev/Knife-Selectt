import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useLogin, getGetMeQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { CartoonyButton } from "@/components/ui/CartoonyButton";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";

export default function Login() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const loginMutation = useLogin({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        toast({ title: "Welcome back!", description: "Successfully logged in." });
        setLocation("/");
      },
      onError: (error: any) => {
        toast({ 
          title: "Login failed", 
          description: error.error || "Invalid credentials", 
          variant: "destructive" 
        });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    loginMutation.mutate({ data: { email, password } });
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-card border-4 border-border cartoony-shadow rounded-3xl p-8 relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-secondary/20 rounded-full blur-3xl" />
        
        <h1 className="text-4xl font-display text-white text-stroke-sm text-center mb-8 relative z-10">
          LOGIN TO PLAY
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
          <div className="space-y-2">
            <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider ml-2">Email Address</label>
            <Input 
              type="email" 
              placeholder="player@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              className="bg-input border-2 border-border h-14 text-lg rounded-xl focus-visible:ring-primary focus-visible:border-primary cartoony-shadow-sm"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider ml-2">Password</label>
            <Input 
              type="password" 
              placeholder="••••••••"
              value={password}
              onChange={e => setPassword(e.target.value)}
              className="bg-input border-2 border-border h-14 text-lg rounded-xl focus-visible:ring-primary focus-visible:border-primary cartoony-shadow-sm"
              required
            />
          </div>

          <CartoonyButton 
            type="submit" 
            variant="primary" 
            size="lg" 
            className="w-full mt-4"
            isLoading={loginMutation.isPending}
          >
            LET'S GO!
          </CartoonyButton>

          <p className="text-center text-muted-foreground font-bold mt-6">
            Don't have an account?{" "}
            <Link href="/register" className="text-primary hover:underline hover:text-white transition-colors">
              Create one here
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
