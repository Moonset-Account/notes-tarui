import React, { useState, useCallback, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface ResizablePanelProps {
  children: React.ReactNode;
  defaultSize?: number;
  minSize?: number;
  maxSize?: number;
  onResize?: (size: number) => void;
  className?: string;
  side?: 'left' | 'right';
}

export const ResizablePanel: React.FC<ResizablePanelProps> = ({
  children,
  defaultSize = 300,
  minSize = 200,
  maxSize = 600,
  onResize,
  className,
  side = 'right',
}) => {
  const [size, setSize] = useState(defaultSize);
  const [isResizing, setIsResizing] = useState(false);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
  }, []);

  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const startX = e.clientX;
      let currentSize = size;

      const moveHandler = (moveEvent: MouseEvent) => {
        const delta = side === 'right' ? moveEvent.clientX - startX : startX - moveEvent.clientX;
        const newSize = Math.min(Math.max(currentSize + delta, minSize), maxSize);
        setSize(newSize);
        onResize?.(newSize);
      };

      const upHandler = () => {
        setIsResizing(false);
        document.removeEventListener('mousemove', moveHandler);
        document.removeEventListener('mouseup', upHandler);
      };

      document.addEventListener('mousemove', moveHandler);
      document.addEventListener('mouseup', upHandler);
    };

    const handler = (e: MouseEvent) => handleMouseMove(e);
    document.addEventListener('mousemove', handler);
    return () => document.removeEventListener('mousemove', handler);
  }, [isResizing, size, minSize, maxSize, onResize, side]);

  return (
    <div className={cn('flex h-full', className)}>
      <div className="h-full flex-shrink-0" style={{ width: size }}>
        {children}
      </div>
      <div
        className={cn(
          'w-1 cursor-col-resize hover:bg-primary/50 transition-colors flex-shrink-0',
          isResizing && 'bg-primary'
        )}
        onMouseDown={handleMouseDown}
      />
    </div>
  );
};
