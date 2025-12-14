import { Icons } from '@/components/icons';
import { cn } from '@/lib/utils';

export function Header() {
  return (
    <header className="py-4 border-b bg-card">
      <div className="container mx-auto flex items-center gap-3">
        <Icons.Logo className="h-8 w-8 text-primary" />
        <h1
          className={cn(
            'text-2xl font-bold text-primary font-headline tracking-tight'
          )}
        >
          BannerBuddy
        </h1>
      </div>
    </header>
  );
}
