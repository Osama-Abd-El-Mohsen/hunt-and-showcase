import React, { useRef, useEffect, useState, useCallback } from 'react';

interface BeforeAfterComparisonProps {
  before: string;
  after: string;
  beforeLabel?: string;
  afterLabel?: string;
}

const BeforeAfterComparison: React.FC<BeforeAfterComparisonProps> = ({
  before,
  after,
  beforeLabel = 'Before',
  afterLabel = 'After',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const updateSliderFromClientX = useCallback((clientX: number) => {
    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const x = clientX - rect.left;
      const percentage = (x / rect.width) * 100;
      setSliderPos(Math.max(0, Math.min(100, percentage)));
    }
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    updateSliderFromClientX(e.clientX);
    setIsDragging(true);
  };

  useEffect(() => {
    if (!isDragging) return;

    const handlePointerMove = (e: PointerEvent) => {
      updateSliderFromClientX(e.clientX);
    };

    const handlePointerUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('pointermove', handlePointerMove);
    document.addEventListener('pointerup', handlePointerUp);

    return () => {
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerup', handlePointerUp);
    };
  }, [isDragging, updateSliderFromClientX]);

  return (
    <div className="w-full card-elevated overflow-hidden">
      <div
        ref={containerRef}
        className="relative w-full aspect-video overflow-hidden cursor-col-resize bg-muted touch-none"
        onPointerDown={handlePointerDown}
      >
        {/* After Image (background) */}
        <img
          src={after}
          alt={afterLabel}
          className="absolute inset-0 w-full h-full object-cover"
          draggable={false}
        />

        {/* Before Image (foreground) */}
        <div
          className="absolute inset-0 h-full w-full overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - sliderPos}% 0 0)` }}
        >
          <img
            src={before}
            alt={beforeLabel}
            className="h-full w-full object-cover"
            draggable={false}
          />
        </div>

        {/* Slider Handle */}
        <div
          className="absolute top-0 bottom-0 w-1 bg-primary cursor-col-resize transition-all"
          style={{ left: `${sliderPos}%` }}
        >
          {/* Handle Visual */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-primary rounded-full shadow-lg flex items-center justify-center pointer-events-none">
            <div className="flex gap-1">
              <div className="w-1 h-3 bg-white rounded" />
              <div className="w-1 h-3 bg-white rounded" />
            </div>
          </div>
        </div>

        {/* Labels */}
        <div className="absolute top-4 left-4 px-3 py-1 bg-black/50 rounded text-white text-sm font-medium">
          {beforeLabel}
        </div>
        <div className="absolute top-4 right-4 px-3 py-1 bg-black/50 rounded text-white text-sm font-medium">
          {afterLabel}
        </div>
      </div>
    </div>
  );
};

export default BeforeAfterComparison;
