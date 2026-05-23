import React, { memo, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface LocalizedTextProps {
  value: string | undefined;
  className?: string;
  showAiLabel?: boolean;
}

const LocalizedText: React.FC<LocalizedTextProps> = ({
  value,
  className,
  showAiLabel = true,
}) => {
  const { tMeta } = useLanguage();
  const resolved = useMemo(() => tMeta(value), [tMeta, value]);

  if (!resolved.text) return null;

  return (
    <div className={className}>
      <div>{resolved.text}</div>
      {showAiLabel && resolved.autoTranslated && (
        <div className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wide">
          translated by AI
        </div>
      )}
    </div>
  );
};

export default memo(LocalizedText);