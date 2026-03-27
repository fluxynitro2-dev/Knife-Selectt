import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCoins(amount: number) {
  return new Intl.NumberFormat('en-US').format(amount);
}

export function getRarityColor(rarity: string) {
  const r = rarity.toLowerCase();
  if (r.includes('legendary')) return 'var(--color-rarity-legendary)';
  if (r.includes('ultra')) return 'var(--color-rarity-ultrarare)';
  if (r.includes('rare')) return 'var(--color-rarity-rare)';
  if (r.includes('uncommon')) return 'var(--color-rarity-uncommon)';
  return 'var(--color-rarity-common)';
}

export function getRarityClasses(rarity: string) {
  const r = rarity.toLowerCase();
  if (r.includes('legendary')) return 'bg-yellow-400 border-yellow-600 text-yellow-950';
  if (r.includes('ultra')) return 'bg-purple-500 border-purple-700 text-white';
  if (r.includes('rare')) return 'bg-blue-500 border-blue-700 text-white';
  if (r.includes('uncommon')) return 'bg-green-500 border-green-700 text-white';
  return 'bg-gray-400 border-gray-600 text-white';
}

export function getItemColor(color: string): string {
  const map: Record<string, string> = {
    gray:   '#9ca3af',
    green:  '#22c55e',
    red:    '#ef4444',
    purple: '#a855f7',
    gold:   '#fbbf24',
    violet: '#8b5cf6',
    yellow: '#facc15',
    orange: '#f97316',
  };
  return map[color?.toLowerCase()] || '#9ca3af';
}

export function getRarityGradient(rarity: string) {
  const r = rarity.toLowerCase();
  if (r.includes('legendary')) return 'from-yellow-400/20 to-yellow-600/40 border-yellow-500';
  if (r.includes('ultra')) return 'from-purple-500/20 to-purple-700/40 border-purple-500';
  if (r.includes('rare')) return 'from-blue-500/20 to-blue-700/40 border-blue-500';
  if (r.includes('uncommon')) return 'from-green-500/20 to-green-700/40 border-green-500';
  return 'from-gray-400/20 to-gray-600/40 border-gray-500';
}
