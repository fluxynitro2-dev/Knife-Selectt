import { useState, useEffect, useRef } from "react";
import { useRoute, Link } from "wouter";
import { useGetCases, useOpenCase, useGetMe, getGetMeQueryKey, type CaseItem } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { CartoonyButton } from "@/components/ui/CartoonyButton";
import { cn, getRarityColor, getRarityGradient, formatCoins } from "@/lib/utils";
import { playTick, playWin, unlockAudio } from "@/lib/sounds";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Loader2, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const ITEM_WIDTH = 180; // Width + Margin
const SPIN_DURATION_MS = 4000;
const TRACK_LENGTH = 60;
const WIN_INDEX = 50;

export default function CaseOpening() {
  const [, params] = useRoute("/open/:id");
  const caseId = Number(params?.id);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: user } = useGetMe({ query: { retry: false } });
  const { data: cases, isLoading: casesLoading } = useGetCases();
  
  const currentCase = cases?.find(c => c.id === caseId);
  
  const [isSpinning, setIsSpinning] = useState(false);
  const [trackItems, setTrackItems] = useState<CaseItem[]>([]);
  const [wonItem, setWonItem] = useState<CaseItem | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [spinOffset, setSpinOffset] = useState(0);
  
  const trackRef = useRef<HTMLDivElement>(null);
  const tickIntervalRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Initialize track with random items
  useEffect(() => {
    if (currentCase && !isSpinning && !wonItem) {
      generateTrack(null);
    }
  }, [currentCase]);

  const generateTrack = (winner: CaseItem | null) => {
    if (!currentCase) return;
    const newTrack = [];
    for (let i = 0; i < TRACK_LENGTH; i++) {
      if (i === WIN_INDEX && winner) {
        newTrack.push(winner);
      } else {
        // Pick random item based loosely on chance
        const rand = Math.random() * 100;
        let selected = currentCase.items[0];
        let acc = 0;
        for (const item of currentCase.items) {
          acc += item.chance;
          if (rand <= acc) {
            selected = item;
            break;
          }
        }
        newTrack.push(selected);
      }
    }
    setTrackItems(newTrack);
    setSpinOffset(0);
  };

  const stopTicks = () => {
    if (tickIntervalRef.current) {
      clearInterval(tickIntervalRef.current);
      tickIntervalRef.current = null;
    }
  };

  const startTicks = () => {
    stopTicks();
    // Start fast ticks that slow down as spin decelerates
    const startTime = Date.now();
    const schedule = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / SPIN_DURATION_MS, 1);
      // Interval goes from 40ms (fast) → 200ms (slow) as spin decelerates
      const interval = 40 + progress * progress * 160;
      playTick();
      if (elapsed < SPIN_DURATION_MS - 100) {
        tickIntervalRef.current = setTimeout(schedule, interval);
      }
    };
    tickIntervalRef.current = setTimeout(schedule, 40);
  };

  const openMutation = useOpenCase({
    mutation: {
      onSuccess: (data) => {
        setWonItem(data.item);
        generateTrack(data.item);
        
        // Calculate offset to perfectly center the WIN_INDEX item
        const centerOffset = (window.innerWidth / 2) - (ITEM_WIDTH / 2);
        const targetOffset = -(WIN_INDEX * ITEM_WIDTH) + centerOffset;
        
        // Add random slight offset so it doesn't land perfectly centered every time
        const randomNudge = (Math.random() - 0.5) * (ITEM_WIDTH * 0.8);
        
        setTimeout(() => {
          setSpinOffset(targetOffset + randomNudge);
        }, 100);

        // Wait for spin to finish then reveal
        setTimeout(() => {
          stopTicks();
          setIsSpinning(false);
          setShowResult(true);
          playWin(data.item.rarity);
          queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
        }, SPIN_DURATION_MS + 200);
      },
      onError: (error: any) => {
        stopTicks();
        setIsSpinning(false);
        toast({
          title: "Error opening case",
          description: error.message || "Something went wrong",
          variant: "destructive"
        });
      }
    }
  });

  const handleOpen = () => {
    if (!user) {
      toast({ title: "Login required", description: "You must be logged in to open cases" });
      return;
    }
    if (!currentCase) return;
    if (user.balance < currentCase.price) {
      toast({ title: "Insufficient Coins", description: "You don't have enough coins to open this case", variant: "destructive" });
      return;
    }

    unlockAudio();
    setShowResult(false);
    setWonItem(null);
    setIsSpinning(true);
    setSpinOffset(0);
    startTicks();

    // Immediately deduct the cost from the displayed balance
    queryClient.setQueryData(getGetMeQueryKey(), (old: any) =>
      old ? { ...old, balance: old.balance - currentCase.price } : old
    );

    openMutation.mutate({ caseId });
  };

  if (casesLoading) return <div className="flex justify-center py-20"><Loader2 className="w-12 h-12 animate-spin text-primary" /></div>;
  if (!currentCase) return <div className="text-center py-20 text-xl font-bold">Case not found</div>;

  return (
    <div className="w-full flex flex-col min-h-[calc(100vh-80px)]">
      {/* Header */}
      <div className="max-w-7xl mx-auto w-full px-4 py-6 flex items-center justify-between z-20">
        <Link href="/">
          <CartoonyButton variant="ghost" size="sm"><ArrowLeft className="mr-2 w-5 h-5" /> Back to Cases</CartoonyButton>
        </Link>
        <div className="text-right">
          <h2 className="text-2xl font-display text-white text-stroke-sm">{currentCase.name}</h2>
          <p className="text-primary font-bold">{formatCoins(currentCase.price)} Coins</p>
        </div>
      </div>

      {/* Main Opening Area */}
      <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden py-12">
        
        {/* The Track Container */}
        <div className="w-full relative py-10 bg-black/60 border-y-8 border-border cartoony-shadow-sm shadow-inner mb-12 overflow-hidden flex items-center">
          
          {/* Center Indicator Line */}
          <div className="absolute left-1/2 top-0 bottom-0 w-1 bg-yellow-400 z-30 shadow-[0_0_15px_rgba(250,204,21,1)] -translate-x-1/2 rounded-full" />
          <div className="absolute left-1/2 top-0 bottom-0 w-8 bg-gradient-to-b from-yellow-400/20 to-transparent z-20 -translate-x-1/2 pointer-events-none" />

          {/* The Scrolling Items */}
          <div 
            ref={trackRef}
            className="flex items-center"
            style={{ 
              transform: `translate3d(${spinOffset}px, 0, 0)`,
              transition: isSpinning ? `transform ${SPIN_DURATION_MS}ms cubic-bezier(0.15, 0.85, 0.2, 1)` : 'none',
              willChange: 'transform'
            }}
          >
            {trackItems.map((item, idx) => (
              <div 
                key={idx} 
                className="flex-shrink-0 flex flex-col items-center justify-center mx-2 bg-card border-4 cartoony-shadow-sm rounded-2xl p-4 transition-all"
                style={{ 
                  width: ITEM_WIDTH - 16, // account for mx-2 (8px each side)
                  height: ITEM_WIDTH - 16,
                  borderColor: getRarityColor(item.rarity),
                  opacity: (!isSpinning && showResult && idx !== WIN_INDEX) ? 0.3 : 1
                }}
              >
                <div className="h-24 w-24 flex items-center justify-center relative">
                  <div className="absolute inset-0 blur-xl opacity-40 rounded-full" style={{ backgroundColor: getRarityColor(item.rarity) }} />
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain relative z-10 drop-shadow-lg" />
                </div>
                <div className="mt-2 text-center">
                  <p className="text-sm font-bold text-white truncate w-full px-2" style={{ textShadow: '1px 1px 2px rgba(0,0,0,0.8)' }}>{item.name}</p>
                </div>
              </div>
            ))}
          </div>
          
          {/* Side Fades */}
          <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-background to-transparent z-10 pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-background to-transparent z-10 pointer-events-none" />
        </div>

        {/* Action Button */}
        <div className="z-20">
          {!isSpinning && !showResult && (
            <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
              <CartoonyButton 
                size="xl" 
                variant="primary" 
                onClick={handleOpen}
                disabled={openMutation.isPending}
                className="text-2xl px-16 shadow-[0_0_30px_rgba(255,51,51,0.5)]"
              >
                {openMutation.isPending ? "PREPARING..." : `OPEN FOR ${formatCoins(currentCase.price)}`}
              </CartoonyButton>
            </motion.div>
          )}
        </div>

        {/* Won Modal overlay */}
        <AnimatePresence>
          {showResult && wonItem && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <motion.div 
                initial={{ scale: 0.5, y: 50 }}
                animate={{ scale: 1, y: 0 }}
                className={cn(
                  "relative max-w-lg w-full bg-card rounded-[2rem] p-8 flex flex-col items-center border-8 cartoony-shadow",
                  getRarityGradient(wonItem.rarity)
                )}
                style={{ borderColor: getRarityColor(wonItem.rarity) }}
              >
                <Sparkles className="absolute top-4 right-4 w-8 h-8 text-yellow-400 animate-pulse" />
                <Sparkles className="absolute bottom-4 left-4 w-6 h-6 text-white animate-pulse delay-150" />
                
                <h3 className="text-4xl font-display text-white text-stroke-md mb-2 text-center uppercase tracking-widest">
                  YOU WON!
                </h3>
                <p className="text-xl font-bold mb-8" style={{ color: getRarityColor(wonItem.rarity) }}>
                  {wonItem.rarity} Item
                </p>

                <div className="relative w-64 h-64 mb-8">
                  <div className="absolute inset-0 blur-[60px] opacity-60 rounded-full" style={{ backgroundColor: getRarityColor(wonItem.rarity) }} />
                  <motion.img 
                    initial={{ rotate: -15, scale: 0.8 }}
                    animate={{ rotate: 0, scale: 1.1 }}
                    transition={{ type: "spring", bounce: 0.5 }}
                    src={wonItem.imageUrl} 
                    alt={wonItem.name} 
                    className="w-full h-full object-contain relative z-10 drop-shadow-[0_20px_30px_rgba(0,0,0,0.8)]" 
                  />
                </div>

                <h4 className="text-3xl font-display text-white text-stroke-sm mb-2 text-center">
                  {wonItem.name}
                </h4>
                <div className="bg-black/40 px-6 py-2 rounded-xl border border-white/10 mb-8">
                  <p className="text-2xl font-bold text-yellow-400">Value: {formatCoins(wonItem.value)} 🪙</p>
                </div>

                <div className="flex gap-4 w-full">
                  <CartoonyButton variant="secondary" size="lg" className="flex-1" onClick={() => setShowResult(false)}>
                    CLOSE
                  </CartoonyButton>
                  <CartoonyButton variant="primary" size="lg" className="flex-1" onClick={handleOpen}>
                    OPEN AGAIN
                  </CartoonyButton>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
      
      {/* What's inside section */}
      <div className="max-w-5xl mx-auto w-full px-4 pb-12">
        <h3 className="text-2xl font-display text-white text-stroke-sm mb-6 text-center">What's Inside</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {currentCase.items.map(item => (
            <div 
              key={item.id} 
              className="bg-card/50 rounded-2xl border-2 p-3 flex flex-col items-center hover:bg-card transition-colors"
              style={{ borderColor: getRarityColor(item.rarity) }}
            >
              <img src={item.imageUrl} alt={item.name} className="w-16 h-16 object-contain drop-shadow-md mb-2" />
              <p className="text-xs font-bold text-white text-center truncate w-full">{item.name}</p>
              <p className="text-[10px] font-black mt-1" style={{ color: getRarityColor(item.rarity) }}>{item.chance}%</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
