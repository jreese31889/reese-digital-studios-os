import React from 'react';
import { ErrorBoundary as ReactErrorBoundary, FallbackProps } from 'react-error-boundary';
import { motion } from 'motion/react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

function ErrorFallback({ error, resetErrorBoundary }: FallbackProps) {
  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-6 text-center">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-4xl bg-blue-600/5 rounded-full blur-[120px] pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full relative z-10"
      >
        <div className="w-20 h-20 bg-rose-500/10 rounded-3xl flex items-center justify-center mx-auto mb-8 border border-rose-500/20">
          <AlertTriangle size={40} className="text-rose-500" />
        </div>
        
        <h1 className="text-3xl font-bold text-white mb-4">Something went wrong</h1>
        <p className="text-slate-400 mb-8 leading-relaxed">
          We encountered an unexpected error. Don't worry, our team has been notified.
        </p>
        
        <div className="flex flex-col gap-4">
          <button
            onClick={resetErrorBoundary}
            className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-bold px-8 py-4 rounded-2xl transition-all shadow-lg shadow-blue-900/40"
          >
            <RefreshCw size={20} />
            Try Again
          </button>
          <a
            href="/"
            className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold px-8 py-4 rounded-2xl border border-slate-800 transition-all"
          >
            <Home size={20} />
            Back to Home
          </a>
        </div>
        
        {process.env.NODE_ENV === 'development' && error && (
          <div className="mt-12 p-6 bg-slate-900 border border-slate-800 rounded-2xl text-left overflow-auto max-h-48">
            <p className="text-rose-500 font-mono text-xs mb-2">Error Details:</p>
            <pre className="text-slate-500 font-mono text-[10px] whitespace-pre-wrap">
              {(error as any)?.message || error?.toString()}
            </pre>
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default function ErrorBoundary({ children }: { children: React.ReactNode }) {
  return (
    <ReactErrorBoundary
      FallbackComponent={ErrorFallback}
      onReset={() => {
        // Reset the state of your app so the error doesn't happen again
        window.location.reload();
      }}
    >
      {children}
    </ReactErrorBoundary>
  );
}
