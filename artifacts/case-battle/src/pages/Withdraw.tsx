import { useState } from "react";
import { useGetMe, useCreateWithdraw, useGetInventory, getGetMeQueryKey, getGetInventoryQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { CartoonyButton } from "@/components/ui/CartoonyButton";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { formatCoins, getRarityClasses } from "@/lib/utils";
import { playWithdrawal, unlockAudio } from "@/lib/sounds";
import { Loader2, CheckCircle, Clock, Send, Package, X, CheckSquare, Square } from "lucide-react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

export default function Withdraw() {
  const { data: user, isLoading } = useGetMe({ query: { retry: false } });
  const { data: inventory, isLoading: inventoryLoading } = useGetInventory({ query: { enabled: !!user } });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [robloxUsername, setRobloxUsername] = useState<string>("");
  const [submitted, setSubmitted] = useState(false);

  const withdrawMutation = useCreateWithdraw({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetInventoryQueryKey() });
        playWithdrawal();
        setSubmitted(true);
        setSelectedIds([]);
        setRobloxUsername("");
      },
      onError: (error: any) => {
        toast({
          title: "Request failed",
          description: error.error || "Could not process withdrawal",
          variant: "destructive",
        });
      },
    },
  });

  const availableItems = inventory?.filter(i => i.status === "available") ?? [];

  const toggleSelect = (id: number) => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    );
  };

  const selectAll = () => {
    setSelectedIds(availableItems.map(i => i.id));
  };

  const clearAll = () => setSelectedIds([]);

  const selectedItems = availableItems.filter(i => selectedIds.includes(i.id));
  const totalValue = selectedItems.reduce((sum, i) => sum + i.itemValue, 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    unlockAudio();
    if (selectedIds.length === 0) {
      toast({ title: "No knives selected", description: "Please select at least one knife to withdraw", variant: "destructive" });
      return;
    }
    if (!robloxUsername.trim()) {
      toast({ title: "Roblox username required", variant: "destructive" });
      return;
    }
    withdrawMutation.mutate({ data: { inventoryIds: selectedIds, robloxUsername: robloxUsername.trim() } });
  };

  if (isLoading) return (
    <div className="flex justify-center py-20">
      <Loader2 className="w-12 h-12 animate-spin text-primary" />
    </div>
  );

  if (!user) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center max-w-md"
        >
          <div className="text-8xl mb-6">🔪</div>
          <h2 className="text-4xl font-display text-white text-stroke-sm mb-3">Login to Withdraw</h2>
          <p className="text-muted-foreground font-bold mb-8 text-lg">You need an account to withdraw your knives.</p>
          <div className="flex gap-4 justify-center">
            <Link href="/login"><CartoonyButton variant="primary" size="lg">Login</CartoonyButton></Link>
            <Link href="/register"><CartoonyButton variant="secondary" size="lg">Register</CartoonyButton></Link>
          </div>
        </motion.div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center max-w-md"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
            className="w-28 h-28 bg-green-500/20 border-4 border-green-500 rounded-full flex items-center justify-center mx-auto mb-6"
          >
            <CheckCircle className="w-14 h-14 text-green-400" />
          </motion.div>
          <h2 className="text-4xl font-display text-white text-stroke-sm mb-3">Request Sent!</h2>
          <p className="text-muted-foreground font-bold mb-2 text-lg">Your knife withdrawal has been submitted.</p>
          <p className="text-muted-foreground font-bold mb-8">Your Robux will be delivered within <span className="text-yellow-400">24–48 hours</span>.</p>
          <div className="flex gap-4 justify-center">
            <CartoonyButton variant="secondary" size="lg" onClick={() => setSubmitted(false)}>
              New Request
            </CartoonyButton>
            <Link href="/"><CartoonyButton variant="primary" size="lg">Play More</CartoonyButton></Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-4 py-6 sm:py-12">

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6 sm:mb-10"
      >
        <div className="inline-flex items-center gap-2 bg-green-500/10 border-2 border-green-500/30 rounded-full px-4 py-1.5 mb-4">
          <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-green-400 font-bold text-xs uppercase tracking-widest">Withdrawals Open</span>
        </div>
        <h1 className="text-3xl sm:text-5xl font-display text-white text-stroke-md drop-shadow-2xl mb-2">
          WITHDRAW <span className="text-green-400">KNIVES</span>
        </h1>
        <p className="text-muted-foreground font-bold text-sm sm:text-lg">Select knives from your inventory to withdraw to Roblox</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 sm:gap-8">

        {/* Left: Inventory */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-3 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display text-white">YOUR INVENTORY</h2>
            {availableItems.length > 0 && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={selectAll}
                  className="text-xs font-bold text-green-400 hover:text-green-300 hover:underline"
                >
                  Select All
                </button>
                {selectedIds.length > 0 && (
                  <>
                    <span className="text-muted-foreground">·</span>
                    <button
                      type="button"
                      onClick={clearAll}
                      className="text-xs font-bold text-red-400 hover:text-red-300 hover:underline"
                    >
                      Clear
                    </button>
                  </>
                )}
              </div>
            )}
          </div>

          {inventoryLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : availableItems.length === 0 ? (
            <div className="bg-card border-4 border-border rounded-3xl p-12 text-center cartoony-shadow">
              <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-display text-white mb-2">Empty Inventory</h3>
              <p className="text-muted-foreground font-bold mb-6">Open some cases to get knives you can withdraw!</p>
              <Link href="/">
                <CartoonyButton variant="primary" size="lg">Open Cases</CartoonyButton>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 sm:gap-3 max-h-[400px] sm:max-h-[540px] overflow-y-auto pr-1">
              {availableItems.map(item => {
                const selected = selectedIds.includes(item.id);
                return (
                  <motion.button
                    key={item.id}
                    type="button"
                    onClick={() => toggleSelect(item.id)}
                    whileTap={{ scale: 0.95 }}
                    className={cn(
                      "relative text-left bg-card border-4 rounded-2xl p-3 transition-all cursor-pointer cartoony-shadow-sm",
                      selected
                        ? "border-green-500 bg-green-500/10 shadow-green-500/20 shadow-lg"
                        : "border-border hover:border-primary/50"
                    )}
                  >
                    {/* Check icon */}
                    <div className="absolute top-2 right-2">
                      {selected
                        ? <CheckSquare className="w-5 h-5 text-green-400" />
                        : <Square className="w-5 h-5 text-muted-foreground/40" />
                      }
                    </div>

                    {/* Item image */}
                    <div className={cn("w-full aspect-square rounded-xl mb-2 flex items-center justify-center overflow-hidden", getRarityClasses(item.itemRarity))}>
                      <img
                        src={item.itemImageUrl}
                        alt={item.itemName}
                        className="w-full h-full object-contain p-1"
                        onError={e => { (e.target as HTMLImageElement).src = "/images/knife-rusty.png"; }}
                      />
                    </div>

                    {/* Item info */}
                    <p className="text-white font-bold text-xs truncate pr-4">{item.itemName}</p>
                    <p className="text-yellow-400 font-bold text-xs">{formatCoins(item.itemValue)} coins</p>
                    <span className={cn("text-xs font-bold capitalize", {
                      "text-gray-400": item.itemRarity === "common",
                      "text-blue-400": item.itemRarity === "uncommon",
                      "text-purple-400": item.itemRarity === "rare",
                      "text-pink-400": item.itemRarity === "epic",
                      "text-yellow-400": item.itemRarity === "legendary",
                    })}>
                      {item.itemRarity}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          )}
        </motion.div>

        {/* Right: Summary + Form */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.15 }}
          className="lg:col-span-2 space-y-4"
        >

          {/* Selected Summary */}
          <div className="relative overflow-hidden bg-gradient-to-br from-green-500/20 to-emerald-500/10 border-4 border-green-500/50 rounded-3xl p-5 cartoony-shadow text-center">
            <p className="text-muted-foreground font-bold uppercase tracking-wider text-sm mb-2">Selected Knives</p>
            <div className="text-5xl font-display text-white text-stroke-sm mb-1">
              {selectedIds.length}
            </div>
            <p className="text-green-400 font-bold text-sm mb-3">
              Total Value: <span className="text-white">{formatCoins(totalValue)} coins</span>
            </p>
            {selectedItems.length > 0 && (
              <div className="flex flex-wrap gap-1 justify-center mt-3 max-h-24 overflow-y-auto">
                {selectedItems.map(item => (
                  <div
                    key={item.id}
                    className="flex items-center gap-1 bg-green-500/20 border border-green-500/40 rounded-full px-2 py-0.5"
                  >
                    <span className="text-xs font-bold text-green-300 truncate max-w-[80px]">{item.itemName}</span>
                    <button
                      type="button"
                      onClick={() => toggleSelect(item.id)}
                      className="text-green-400/60 hover:text-red-400 shrink-0"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* How It Works - hidden on mobile to save space */}
          <div className="hidden sm:block bg-card border-4 border-border rounded-3xl p-5 cartoony-shadow">
            <h3 className="text-white font-display text-lg mb-4">HOW IT WORKS</h3>
            <div className="space-y-3">
              {[
                { icon: "🔪", label: "Select knives from your inventory" },
                { icon: "🎮", label: "Enter your Roblox username" },
                { icon: <Send className="w-4 h-4" />, label: "Submit your request" },
                { icon: <Clock className="w-4 h-4" />, label: "Robux delivered within 24–48 hours" },
              ].map((step, i) => (
                <div key={i} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 border-2 border-primary/50 flex items-center justify-center shrink-0 text-sm text-primary font-bold">
                    {typeof step.icon === "string" ? step.icon : step.icon}
                  </div>
                  <p className="text-sm font-bold text-muted-foreground">{step.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="bg-card border-4 border-border rounded-3xl p-5 cartoony-shadow space-y-4">
            <div className="h-1 bg-gradient-to-r from-green-500 via-emerald-400 to-green-600 rounded-full -mx-5 -mt-5 mb-4" />
            <h3 className="text-white font-display text-lg">SUBMIT REQUEST</h3>

            <div className="space-y-2">
              <label className="text-sm font-bold text-muted-foreground uppercase tracking-wider">
                Your Roblox Username
              </label>
              <Input
                type="text"
                placeholder="e.g. KnifeCase_Player"
                value={robloxUsername}
                onChange={e => setRobloxUsername(e.target.value)}
                className="bg-input border-2 border-border h-12 text-base font-bold rounded-2xl focus-visible:ring-green-500 focus-visible:border-green-500 cartoony-shadow-sm"
                required
              />
              <p className="text-xs text-muted-foreground font-bold">Must match your exact Roblox username (case sensitive)</p>
            </div>

            <CartoonyButton
              type="submit"
              variant="success"
              size="lg"
              className="w-full bg-green-500 hover:bg-green-400 border-green-700 text-white"
              isLoading={withdrawMutation.isPending}
              disabled={selectedIds.length === 0 || !robloxUsername.trim()}
            >
              <Send className="mr-2 w-5 h-5" />
              {selectedIds.length > 0
                ? `WITHDRAW ${selectedIds.length} KNIFE${selectedIds.length > 1 ? "S" : ""}`
                : "SELECT KNIVES FIRST"
              }
            </CartoonyButton>

            {selectedIds.length > 0 && (
              <p className="text-center text-xs text-muted-foreground font-bold">
                {selectedIds.length} knife(s) will be removed from your inventory upon submission.
              </p>
            )}
          </form>
        </motion.div>
      </div>
    </div>
  );
}
