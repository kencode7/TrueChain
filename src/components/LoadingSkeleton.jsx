import React from 'react';

export function SkeletonCard({ className = '' }) {
  return (
    <div className={`bg-tc-card border border-tc-border rounded-2xl p-5 animate-pulse ${className}`}>
      <div className="h-4 bg-tc-border rounded w-1/3 mb-4" />
      <div className="space-y-2">
        <div className="h-8 bg-tc-border rounded w-2/3" />
        <div className="h-3 bg-tc-border rounded w-1/2" />
      </div>
    </div>
  );
}

export function SkeletonDashboard() {
  return (
    <div className="space-y-4 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-tc-card border border-tc-border rounded-2xl p-5 animate-pulse">
            <div className="h-3 bg-tc-border rounded w-1/3 mb-4" />
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 bg-tc-border rounded-full" />
              <div className="space-y-2 flex-1">
                <div className="h-6 bg-tc-border rounded w-16" />
                <div className="h-3 bg-tc-border rounded w-24" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {[...Array(2)].map((_, i) => (
          <div key={i} className="bg-tc-card border border-tc-border rounded-2xl p-5 animate-pulse">
            <div className="h-3 bg-tc-border rounded w-1/4 mb-4" />
            <div className="h-32 bg-tc-border rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function Shimmer({ className = 'h-4 w-full rounded' }) {
  return <div className={`shimmer ${className}`} />;
}
