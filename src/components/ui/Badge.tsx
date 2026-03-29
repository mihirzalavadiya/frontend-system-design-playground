import React from 'react';
import { cn } from '@/utils/cn';

interface BadgeProps {
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'info';
  size?: 'sm' | 'md';
  children: React.ReactNode;
  className?: string;
}

export function Badge({
  variant = 'default',
  size = 'md',
  children,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full',
        // Variants
        variant === 'default' && 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
        variant === 'primary' && 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300',
        variant === 'success' && 'bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300',
        variant === 'warning' && 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300',
        variant === 'danger' && 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300',
        variant === 'info' && 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300',
        // Sizes
        size === 'sm' && 'px-2 py-0.5 text-xs',
        size === 'md' && 'px-2.5 py-1 text-sm',
        className
      )}
    >
      {children}
    </span>
  );
}
