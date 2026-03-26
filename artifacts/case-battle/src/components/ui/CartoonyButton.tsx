import { ButtonHTMLAttributes, forwardRef } from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

export interface CartoonyButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isLoading?: boolean;
}

export const CartoonyButton = forwardRef<HTMLButtonElement, CartoonyButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => {
    
    const baseStyles = "relative inline-flex items-center justify-center font-display font-bold text-stroke-sm transition-all duration-100 uppercase tracking-wider rounded-xl overflow-hidden z-10 active:translate-y-1 active:border-b-0";
    
    const variants = {
      primary: "bg-primary text-white border-b-4 border-red-800 hover:brightness-110",
      secondary: "bg-secondary text-white border-b-4 border-blue-800 hover:brightness-110",
      success: "bg-green-500 text-white border-b-4 border-green-800 hover:brightness-110",
      danger: "bg-destructive text-white border-b-4 border-red-900 hover:brightness-110",
      ghost: "bg-transparent text-muted-foreground border-b-4 border-transparent hover:bg-muted/50 hover:text-white active:translate-y-0 text-stroke-0 normal-case",
    };
    
    const sizes = {
      sm: "text-sm px-4 py-2",
      md: "text-base px-6 py-3",
      lg: "text-lg px-8 py-4",
      xl: "text-xl px-12 py-5 border-b-[6px] rounded-2xl",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          baseStyles,
          variants[variant],
          sizes[size],
          (disabled || isLoading) && "opacity-60 cursor-not-allowed transform-none border-b-[4px]",
          className
        )}
        {...props}
      >
        <div className="absolute inset-0 bg-white/20 top-0 h-1/3 opacity-0 group-hover:opacity-100 transition-opacity" />
        {isLoading && <Loader2 className="mr-2 h-5 w-5 animate-spin" />}
        <span className="relative z-10 flex items-center justify-center gap-2">
          {children}
        </span>
      </button>
    );
  }
);
CartoonyButton.displayName = "CartoonyButton";
