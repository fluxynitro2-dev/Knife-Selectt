import { useState, useEffect } from "react";
import { useGetMe, useAdminGetUsers, useAdminAddBalance, getAdminGetUsersQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { CartoonyButton } from "@/components/ui/CartoonyButton";
import { Input } from "@/components/ui/input";
import { formatCoins } from "@/lib/utils";
import { ShieldAlert, ShieldCheck, Users, Coins, Loader2, Lock, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

const PANEL_STORAGE_KEY = "admin_panel_unlocked";

export default function Admin() {
  const { data: me, isLoading: meLoading } = useGetMe({ query: { retry: false } });
  const { data: users, isLoading: usersLoading } = useAdminGetUsers({
    query: { enabled: !!me?.isAdmin }
  });
  
  const [panelUnlocked, setPanelUnlocked] = useState(false);
  const [panelPassword, setPanelPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState<number | null>(null);
  const [addAmount, setAddAmount] = useState<string>("100");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Check if already unlocked this session
  useEffect(() => {
    if (sessionStorage.getItem(PANEL_STORAGE_KEY) === "true") {
      setPanelUnlocked(true);
    }
  }, []);

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    setUnlocking(true);
    try {
      const res = await fetch("/api/admin/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ password: panelPassword }),
      });
      if (res.ok) {
        sessionStorage.setItem(PANEL_STORAGE_KEY, "true");
        setPanelUnlocked(true);
        toast({ title: "Access Granted!", description: "Welcome to the Admin Panel" });
      } else {
        toast({ title: "Wrong Password", description: "Incorrect admin panel password", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Could not verify password", variant: "destructive" });
    } finally {
      setUnlocking(false);
      setPanelPassword("");
    }
  };

  const addBalanceMutation = useAdminAddBalance({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getAdminGetUsersQueryKey() });
        toast({ title: "✅ Success!", description: "Balance added successfully" });
        setIsDialogOpen(false);
      },
      onError: (err: any) => {
        toast({ title: "Error", description: err.error || "Failed to add balance", variant: "destructive" });
      }
    }
  });

  const handleAddBalance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) return;
    const amount = Number(addAmount);
    if (isNaN(amount) || amount === 0) return;
    addBalanceMutation.mutate({ userId: selectedUserId, data: { amount } });
  };

  if (meLoading) {
    return <div className="flex justify-center py-20"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>;
  }

  if (!me?.isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center px-4">
        <ShieldAlert className="w-24 h-24 text-destructive mb-6" />
        <h1 className="text-4xl font-display text-white text-stroke-sm mb-4">ACCESS DENIED</h1>
        <p className="text-xl font-bold text-muted-foreground">You don't have admin privileges.</p>
      </div>
    );
  }

  // Password Gate
  if (!panelUnlocked) {
    return (
      <div className="flex items-center justify-center min-h-[70vh] px-4">
        <div className="w-full max-w-md">
          <div className="bg-card border-4 border-primary rounded-3xl p-8 cartoony-shadow text-center">
            <div className="w-20 h-20 bg-primary/20 rounded-full border-4 border-primary flex items-center justify-center mx-auto mb-6">
              <Lock className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-3xl font-display text-white text-stroke-sm mb-2">ADMIN PANEL</h2>
            <p className="text-muted-foreground font-bold mb-8">Enter the admin panel password to continue</p>
            
            <form onSubmit={handleUnlock} className="space-y-4">
              <div className="relative">
                <Input
                  type={showPw ? "text" : "password"}
                  placeholder="Admin panel password..."
                  value={panelPassword}
                  onChange={e => setPanelPassword(e.target.value)}
                  className="bg-input border-2 border-border h-14 text-lg font-bold rounded-xl pr-12 focus-visible:ring-primary focus-visible:border-primary cartoony-shadow-sm"
                  required
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-white"
                >
                  {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
              <CartoonyButton
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                isLoading={unlocking}
              >
                <ShieldCheck className="mr-2 w-5 h-5" /> UNLOCK PANEL
              </CartoonyButton>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex items-center gap-4 mb-10 bg-card p-6 rounded-3xl border-4 border-border cartoony-shadow">
        <div className="w-16 h-16 bg-primary/20 rounded-2xl border-2 border-primary flex items-center justify-center">
          <Users className="w-8 h-8 text-primary" />
        </div>
        <div className="flex-1">
          <h1 className="text-3xl font-display text-white text-stroke-sm">ADMIN PANEL</h1>
          <p className="text-muted-foreground font-bold">Manage users and economy</p>
        </div>
        <CartoonyButton
          variant="ghost"
          size="sm"
          onClick={() => { sessionStorage.removeItem(PANEL_STORAGE_KEY); setPanelUnlocked(false); }}
        >
          <Lock className="w-4 h-4 mr-1" /> Lock
        </CartoonyButton>
      </div>

      {usersLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>
      ) : (
        <div className="bg-card border-4 border-border rounded-3xl overflow-hidden cartoony-shadow">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-muted/50 border-b-2 border-border text-muted-foreground uppercase text-xs tracking-wider font-bold">
                  <th className="p-4">ID</th>
                  <th className="p-4">Username</th>
                  <th className="p-4">Email</th>
                  <th className="p-4 text-right">Balance</th>
                  <th className="p-4 text-center">Cases Opened</th>
                  <th className="p-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users?.map(u => (
                  <tr key={u.id} className="border-b border-border/50 hover:bg-white/5 transition-colors font-bold">
                    <td className="p-4 text-muted-foreground">#{u.id}</td>
                    <td className="p-4 text-white">
                      <span className="flex items-center gap-2">
                        {u.isAdmin && <ShieldAlert className="w-4 h-4 text-primary" />}
                        {u.username}
                      </span>
                    </td>
                    <td className="p-4 text-muted-foreground">{u.email}</td>
                    <td className="p-4 text-right text-yellow-400">
                      {formatCoins(u.balance)} 🪙
                    </td>
                    <td className="p-4 text-center text-muted-foreground">{u.totalOpened}</td>
                    <td className="p-4 text-right">
                      <Dialog open={isDialogOpen && selectedUserId === u.id} onOpenChange={(open) => {
                        setIsDialogOpen(open);
                        if (open) setSelectedUserId(u.id);
                      }}>
                        <DialogTrigger asChild>
                          <CartoonyButton variant="secondary" size="sm">
                            <Coins className="w-4 h-4 mr-2" /> Add Coins
                          </CartoonyButton>
                        </DialogTrigger>
                        <DialogContent className="bg-card border-4 border-border rounded-3xl cartoony-shadow p-6 sm:max-w-md">
                          <DialogHeader>
                            <DialogTitle className="text-2xl font-display text-white text-stroke-sm mb-4">
                              Give Coins to {u.username}
                            </DialogTitle>
                          </DialogHeader>
                          <form onSubmit={handleAddBalance} className="space-y-6">
                            <div className="space-y-2">
                              <label className="text-sm font-bold text-muted-foreground uppercase">Amount (use negative to remove)</label>
                              <Input 
                                type="number" 
                                value={addAmount}
                                onChange={e => setAddAmount(e.target.value)}
                                className="bg-input border-2 border-border h-14 text-xl font-bold rounded-xl focus-visible:ring-primary focus-visible:border-primary cartoony-shadow-sm"
                              />
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                              {[50, 100, 500].map(v => (
                                <button key={v} type="button" onClick={() => setAddAmount(v.toString())}
                                  className="p-2 rounded-xl border-2 border-border bg-input font-bold text-sm hover:border-primary hover:text-primary transition-colors">
                                  +{v}
                                </button>
                              ))}
                            </div>
                            <CartoonyButton 
                              type="submit" 
                              variant="primary" 
                              className="w-full"
                              isLoading={addBalanceMutation.isPending}
                            >
                              ADD {addAmount} COINS
                            </CartoonyButton>
                          </form>
                        </DialogContent>
                      </Dialog>
                    </td>
                  </tr>
                ))}
                {users?.length === 0 && (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-muted-foreground font-bold">No users found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
