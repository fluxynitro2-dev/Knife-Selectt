import { useGetLiveDrops } from "@workspace/api-client-react";
import { getRarityColor, getRarityClasses } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function LiveDropsTicker() {
  const { data: drops } = useGetLiveDrops({ limit: 20 }, {
    query: { refetchInterval: 3000 }
  });

  if (!drops || drops.length === 0) return null;

  // Duplicate items to make the infinite scroll seamless
  const displayDrops = [...drops, ...drops, ...drops];

  return (
    <div className="w-full bg-black/40 border-y border-white/10 overflow-hidden relative h-20 flex items-center shadow-inner">
      <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-background to-transparent z-10" />
      <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-background to-transparent z-10" />
      
      <div className="flex animate-ticker whitespace-nowrap items-center py-2">
        {displayDrops.map((drop, i) => (
          <div 
            key={`${drop.id}-${i}`}
            className="flex items-center gap-3 bg-card border-2 rounded-lg p-2 mx-2 min-w-max cartoony-shadow-sm transition-transform hover:scale-105 cursor-pointer"
            style={{ borderColor: getRarityColor(drop.itemRarity) }}
          >
            <div className={cn("w-12 h-12 rounded-md flex items-center justify-center overflow-hidden border-2", getRarityClasses(drop.itemRarity))}>
              <img src={drop.itemImageUrl} alt={drop.itemName} className="w-10 h-10 object-contain drop-shadow-md" />
            </div>
            <div className="flex flex-col pr-2">
              <span className="text-xs font-bold text-muted-foreground uppercase">{drop.username}</span>
              <span className="text-sm font-display text-white" style={{ color: getRarityColor(drop.itemRarity) }}>
                {drop.itemName}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
