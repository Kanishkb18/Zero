'use client';

import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { 
  Inbox, 
  Send, 
  Archive, 
  Trash2, 
  Star, 
  AlertCircle,
  Settings,
  LogOut,
  Plus,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';

interface SidebarItem {
  icon: React.ElementType;
  label: string;
  href: string;
  count?: number;
}

const defaultFolders: SidebarItem[] = [
  { icon: Inbox, label: 'Inbox', href: '/mail/inbox' },
  { icon: Star, label: 'Starred', href: '/mail/starred' },
  { icon: Send, label: 'Sent', href: '/mail/sent' },
  { icon: Archive, label: 'Archive', href: '/mail/archive' },
  { icon: Trash2, label: 'Trash', href: '/mail/trash' },
  { icon: AlertCircle, label: 'Spam', href: '/mail/spam' },
];

export function MailSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isComposing, setIsComposing] = useState(false);

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/auth/login' });
  };

  const handleCompose = () => {
    router.push('/mail/compose');
  };

  return (
    <div className="w-64 border-r bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4">
          <h2 className="text-lg font-semibold">Zero Mail</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => router.push('/mail/settings')}
          >
            <Settings className="h-4 w-4" />
          </Button>
        </div>

        {/* Compose Button */}
        <div className="px-4 pb-4">
          <Button 
            onClick={handleCompose}
            className="w-full justify-start gap-2"
          >
            <Plus className="h-4 w-4" />
            Compose
          </Button>
        </div>

        {/* Search */}
        <div className="px-4 pb-4">
          <Button
            variant="outline"
            className="w-full justify-start gap-2 text-muted-foreground"
            onClick={() => router.push('/mail/search')}
          >
            <Search className="h-4 w-4" />
            Search mail
          </Button>
        </div>

        <Separator />

        {/* Navigation */}
        <div className="flex-1 overflow-auto p-2">
          <nav className="space-y-1">
            {defaultFolders.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              
              return (
                <Button
                  key={item.href}
                  variant={isActive ? 'secondary' : 'ghost'}
                  className={cn(
                    'w-full justify-start gap-3',
                    isActive && 'bg-secondary'
                  )}
                  onClick={() => router.push(item.href)}
                >
                  <Icon className="h-4 w-4" />
                  <span className="flex-1 text-left">{item.label}</span>
                  {item.count && item.count > 0 && (
                    <span className="text-xs text-muted-foreground">
                      {item.count}
                    </span>
                  )}
                </Button>
              );
            })}
          </nav>
        </div>

        <Separator />

        {/* Footer */}
        <div className="p-4">
          <Button
            variant="ghost"
            className="w-full justify-start gap-2"
            onClick={handleSignOut}
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </div>
    </div>
  );
}
