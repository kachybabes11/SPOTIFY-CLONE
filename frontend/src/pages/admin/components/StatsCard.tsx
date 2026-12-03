import type { ElementType } from 'react';
import { Card, CardContent } from '@/components/ui/card';

type StatsCardProps = {
  icon: ElementType;
  label: string;
  value: string;
  bgColor: string;
  iconColor: string;
};

const StatsCard = ({ bgColor, icon: Icon, iconColor, label, value }: StatsCardProps) => {
  return (
    <Card className={`overflow-hidden border border-white/10 bg-zinc-900/80 shadow-lg shadow-black/20 ${bgColor}`}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-zinc-300/80">{label}</p>
            <p className="mt-3 text-3xl font-bold tracking-tight text-white">{value}</p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/10 backdrop-blur-sm">
            <Icon className={`h-6 w-6 ${iconColor}`} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default StatsCard;