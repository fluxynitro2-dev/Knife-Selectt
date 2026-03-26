import { Link, useLocation } from "wouter";
import { useGetMe, useLogout } from "@workspace/api-client-react";
import { CartoonyButton } from "@/components/ui/CartoonyButton";
import { formatCoins } from "@/lib/utils";
import { LogOut, User as UserIcon, Coins, ShieldCheck, Download } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { getGetMeQueryKey } from "@workspace/api-client-react";

export function Navbar() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { data: user, isLoading } = useGetMe({
    query: { retry: false, staleTime: 1000 * 10, refetchInterval: 1000 * 10 }
  });

  const logoutMutation = useLogout({
    mutation: {
      onSuccess: () => {
        queryClient.setQueryData(getGetMeQueryKey(), null);
        setLocation("/");
      }
    }
  });

  return (
    <nav className="sticky top-0 z-50 w-full bg-card/90 backdrop-blur-md border-b-4 border-border cartoony-shadow px-4 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        <Link href="/" className="flex items-center gap-2 group cursor-pointer hover:scale-105 transition-transform">
          <img 
            src={`${import.meta.env.BASE_URL}images/logo.png`} 
            alt="KnifeCase Logo" 
            className="h-12 w-auto group-hover:brightness-125 transition-all drop-shadow-xl" 
          />
        </Link>

        <div className="flex items-center gap-4">
          {!isLoading && user ? (
            <>
              {user.isAdmin && (
                <Link href="/admin">
                  <CartoonyButton variant="secondary" size="sm" className="hidden sm:flex">
                    <ShieldCheck className="w-4 h-4" /> Admin
                  </CartoonyButton>
                </Link>
              )}
              
              <Link href="/withdraw">
                <CartoonyButton variant="success" size="sm" className="hidden sm:flex">
                  <Download className="w-4 h-4" /> Withdraw
                </CartoonyButton>
              </Link>

              <div className="flex items-center bg-background border-2 border-border rounded-xl p-1 cartoony-shadow-sm">
                <div className="flex items-center gap-2 bg-primary/20 text-primary font-display font-bold px-4 py-2 rounded-lg border border-primary/50">
                  <Coins className="w-5 h-5 text-yellow-400 drop-shadow-md" />
                  <span className="text-yellow-400 text-stroke-sm tracking-widest">{formatCoins(user.balance)}</span>
                </div>
                <div className="px-4 font-bold text-white hidden md:block">
                  {user.username}
                </div>
                <button 
                  onClick={() => logoutMutation.mutate()}
                  className="p-2 hover:bg-white/10 rounded-lg text-muted-foreground hover:text-white transition-colors ml-1"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            </>
          ) : !isLoading ? (
            <div className="flex items-center gap-3">
              <Link href="/login">
                <CartoonyButton variant="ghost" size="sm">Login</CartoonyButton>
              </Link>
              <Link href="/register">
                <CartoonyButton variant="primary" size="sm">Play Now</CartoonyButton>
              </Link>
            </div>
          ) : (
            <div className="h-10 w-32 bg-muted animate-pulse rounded-xl"></div>
          )}
        </div>
      </div>
    </nav>
  );
}
