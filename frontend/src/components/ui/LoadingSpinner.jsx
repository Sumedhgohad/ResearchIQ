import { Loader2 } from 'lucide-react';

export function LoadingSpinner({ size = 'md', text = 'Loading...' }) {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 text-slate-500">
      <Loader2 className={`${sizes[size] || sizes.md} animate-spin text-slate-700`} />
      {text && <p className="mt-2 text-sm font-medium text-slate-600">{text}</p>}
    </div>
  );
}

export default LoadingSpinner;
