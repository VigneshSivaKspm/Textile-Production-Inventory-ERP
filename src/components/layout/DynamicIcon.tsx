import React from 'react';
import * as Icons from 'lucide-react';

interface DynamicIconProps {
  name: string;
  className?: string;
}

export const DynamicIcon: React.FC<DynamicIconProps> = ({ name, className = 'h-4 w-4' }) => {
  const IconComp = (Icons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[name];
  if (!IconComp) return <Icons.CircleDot className={className} />;
  return <IconComp className={className} />;
};
