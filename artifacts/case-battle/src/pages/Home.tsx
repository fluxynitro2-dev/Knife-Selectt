import { useGetCases } from "@workspace/api-client-react";
import { Link } from "wouter";
import { CartoonyButton } from "@/components/ui/CartoonyButton";
import { getRarityColor, formatCoins } from "@/lib/utils";
import { motion } from "framer-motion";
import { Package, Lock } from "lucide-react";

export default function Home() {
  const { data: cases, isLoading } = useGetCases();

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-12">
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-center mb-16"
      >
        <img
          src={`${import.meta.env.BASE_URL}images/logo.png`}
          alt="KnifeCase"
          className="h-32 md:h-44 w-auto drop-shadow-[0_10px_30px_rgba(255,51,51,0.4)] hover:scale-105 transition-transform duration-300"
        />
      </motion.div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[1,2,3].map(i => (
            <div key={i} className="h-96 bg-card rounded-3xl animate-pulse border-4 border-border"></div>
          ))}
        </div>
      ) : cases && cases.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {cases.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -10 }}
              className="bg-card rounded-3xl p-6 border-4 border-border cartoony-shadow flex flex-col items-center relative overflow-hidden group"
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
              
              <h2 className="text-3xl font-display text-white text-stroke-sm mb-2 relative z-10">{c.name}</h2>
              <p className="text-muted-foreground font-bold mb-6 text-center relative z-10">{c.description}</p>
              
              <div className="relative w-48 h-48 mb-8 z-10 transform group-hover:scale-110 transition-transform duration-300">
                <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
                <img 
                  src={c.imageUrl} 
                  alt={c.name} 
                  className="w-full h-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]" 
                />
              </div>

              <div className="w-full grid grid-cols-5 gap-1 mb-8 z-10">
                {c.items.slice(0, 5).map(item => (
                  <div 
                    key={item.id} 
                    title={`${item.name} (${item.chance}%)`}
                    className="aspect-square bg-background rounded-md border-b-2 flex items-center justify-center p-1"
                    style={{ borderColor: getRarityColor(item.rarity) }}
                  >
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain" />
                  </div>
                ))}
              </div>

              <div className="mt-auto w-full z-10">
                <Link href={`/open/${c.id}`}>
                  <CartoonyButton variant="primary" size="xl" className="w-full">
                    OPEN FOR <span className="text-yellow-400 ml-1">{formatCoins(c.price)}</span>
                  </CartoonyButton>
                </Link>
              </div>
            </motion.div>
          ))}
          
          {/* Coming Soon placeholder */}
          <div className="bg-card/50 rounded-3xl border-4 border-dashed border-border flex flex-col items-center justify-center p-8 opacity-60">
            <Lock className="w-16 h-16 text-muted-foreground mb-4" />
            <h3 className="text-2xl font-display text-muted-foreground text-stroke-sm">SECRET CASE</h3>
            <p className="text-sm font-bold mt-2">Unlocks at Level 10</p>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-card rounded-3xl border-4 border-border cartoony-shadow">
          <Package className="w-20 h-20 text-muted-foreground mx-auto mb-6" />
          <h2 className="text-3xl font-display text-white mb-2">No Cases Found</h2>
          <p className="text-muted-foreground font-bold">The admin needs to add some cases!</p>
        </div>
      )}
    </div>
  );
}
