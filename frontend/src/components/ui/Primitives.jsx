import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// ==================== CARD ====================
export const Card = React.forwardRef(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("rounded-2xl glass border border-slate-800/80 text-slate-50 shadow-xl overflow-hidden transition-all duration-300 hover:border-slate-700/60", className)}
    {...props}
  />
));
Card.displayName = "Card";

export const CardHeader = ({ className, ...props }) => (
  <div className={cn("flex flex-col space-y-2 p-7 border-b border-slate-800/50 bg-[#161b26]/50", className)} {...props} />
);

export const CardTitle = ({ className, ...props }) => (
  <h3 className={cn("text-xl font-bold leading-snug tracking-tight text-white", className)} {...props} />
);

export const CardDescription = ({ className, ...props }) => (
  <p className={cn("text-sm text-slate-400/90 leading-relaxed", className)} {...props} />
);

export const CardContent = ({ className, ...props }) => (
  <div className={cn("p-7", className)} {...props} />
);

// ==================== BUTTON ====================
export const Button = React.forwardRef(({ className, variant = "primary", size = "default", ...props }, ref) => {
  const baseStyles = "inline-flex items-center justify-center rounded-xl text-sm font-semibold tracking-wide transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/40 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] hover:scale-[1.01] cursor-pointer";
  
  const variants = {
    primary: "bg-gradient-to-r from-indigo-600 to-[#584bf7] hover:from-indigo-500 hover:to-[#6b5ffd] text-white shadow-lg shadow-[#584bf7]/20 hover:shadow-[#584bf7]/40 border border-indigo-500/20",
    secondary: "bg-[#11151f] hover:bg-[#161b26] text-slate-200 border border-slate-800 hover:border-slate-700",
    outline: "bg-transparent border border-slate-800 hover:bg-[#11151f] hover:border-slate-700 text-slate-300",
    destructive: "bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-600/15 border border-red-500/20",
    ghost: "hover:bg-slate-800/60 text-slate-300 border border-transparent hover:border-slate-800",
  };

  const sizes = {
    default: "h-11 px-5 py-2.5 text-sm",
    sm:      "h-9 px-4 py-2 text-sm rounded-xl",
    lg:      "h-13 px-8 py-3.5 text-base",
    icon:    "h-11 w-11",
  };

  return (
    <button
      ref={ref}
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      {...props}
    />
  );
});
Button.displayName = "Button";

// ==================== INPUT ====================
export const Input = React.forwardRef(({ className, type = "text", ...props }, ref) => (
  <input
    ref={ref}
    type={type}
    className={cn(
      "flex h-12 w-full rounded-xl border border-slate-800 bg-[#11151f] px-4 py-3 text-base text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 hover:border-slate-700 transition-all duration-200 disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Input.displayName = "Input";

// ==================== TEXTAREA ====================
export const Textarea = React.forwardRef(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-[100px] w-full rounded-xl border border-slate-800 bg-[#11151f] px-4 py-3 text-base text-slate-100 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 hover:border-slate-700 transition-all duration-200 disabled:opacity-50 resize-y leading-relaxed",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";

// ==================== LABEL ====================
export const Label = ({ className, ...props }) => (
  <label className={cn("text-sm font-semibold leading-none text-slate-400 select-none tracking-wide", className)} {...props} />
);

// ==================== BADGE ====================
export const Badge = ({ className, variant = "default", ...props }) => {
  const base = "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold tracking-wide transition-colors focus:outline-none";
  const variants = {
    default:     "border-transparent bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
    success:     "border-transparent bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    warning:     "border-transparent bg-amber-500/10 text-amber-400 border-amber-500/20",
    destructive: "border-transparent bg-red-500/10 text-red-400 border-red-500/20",
    slate:       "border-transparent bg-slate-500/10 text-slate-400 border-slate-500/20",
  };
  return <div className={cn(base, variants[variant], className)} {...props} />;
};

// ==================== MODAL/DIALOG ====================
export const Dialog = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#090d16]/85 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-lg glass border border-slate-800 rounded-2xl shadow-2xl p-8 relative animate-slide-in-bubble bg-[#161b26]">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-500 hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        {title && <h3 className="text-xl font-bold text-white mb-5 tracking-tight">{title}</h3>}
        <div className="text-slate-300">{children}</div>
      </div>
    </div>
  );
};
