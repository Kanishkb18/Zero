'use client';

import { 
  RefreshCw, 
  Archive, 
  Trash2, 
  Star, 
  MoreHorizontal,
  Check,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { trpc } from '@/lib/trpc/client';
import { toast } from 'sonner';

interface MailToolbarProps {
  selectedThreadIds: string[];
  onRefresh: () => void;
  folder: string;
}

export function MailToolbar({ selectedThreadIds, onRefresh, folder }: MailToolbarProps) {
  const utils = trpc.useUtils();
  
  const markAsReadMutation = trpc.mail.markAsRead.useMutation({
    onSuccess: () => {
      toast.success('Marked as read');
      utils.mail.listThreads.invalidate();
    },
    onError: (error) => {
      toast.error('Failed to mark as read: ' + error.message);
    },
  });

  const markAsUnreadMutation = trpc.mail.markAsUnread.useMutation({
    onSuccess: () => {
      toast.success('Marked as unread');
      utils.mail.listThreads.invalidate();
    },
    onError: (error) => {
      toast.error('Failed to mark as unread: ' + error.message);
    },
  });

  const archiveMutation = trpc.mail.archiveThreads.useMutation({
    onSuccess: () => {
      toast.success('Archived');
      utils.mail.listThreads.invalidate();
    },
    onError: (error) => {
      toast.error('Failed to archive: ' + error.message);
    },
  });

  const deleteMutation = trpc.mail.deleteThreads.useMutation({
    onSuccess: () => {
      toast.success('Moved to trash');
      utils.mail.listThreads.invalidate();
    },
    onError: (error) => {
      toast.error('Failed to delete: ' + error.message);
    },
  });

  const handleMarkAsRead = () => {
    if (selectedThreadIds.length > 0) {
      markAsReadMutation.mutate({ threadIds: selectedThreadIds });
    }
  };

  const handleMarkAsUnread = () => {
    if (selectedThreadIds.length > 0) {
      markAsUnreadMutation.mutate({ threadIds: selectedThreadIds });
    }
  };

  const handleArchive = () => {
    if (selectedThreadIds.length > 0) {
      archiveMutation.mutate({ threadIds: selectedThreadIds });
    }
  };

  const handleDelete = () => {
    if (selectedThreadIds.length > 0) {
      deleteMutation.mutate({ threadIds: selectedThreadIds });
    }
  };

  const isLoading = 
    markAsReadMutation.isLoading ||
    markAsUnreadMutation.isLoading ||
    archiveMutation.isLoading ||
    deleteMutation.isLoading;

  return (
    <div className="flex items-center justify-between p-4 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex items-center gap-2">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={onRefresh}
          disabled={isLoading}
        >
          <RefreshCw className="h-4 w-4" />
        </Button>
        
        <Separator orientation="vertical" className="h-6" />
        
        {selectedThreadIds.length > 0 && (
          <>
            <Badge variant="secondary">
              {selectedThreadIds.length} selected
            </Badge>
            
            <div className="flex items-center gap-1">
              <Button 
                variant="ghost" 
                size="icon"
                onClick={handleMarkAsRead}
                disabled={isLoading}
                title="Mark as read"
              >
                <Check className="h-4 w-4" />
              </Button>
              
              <Button 
                variant="ghost" 
                size="icon"
                onClick={handleMarkAsUnread}
                disabled={isLoading}
                title="Mark as unread"
              >
                <X className="h-4 w-4" />
              </Button>
              
              <Button 
                variant="ghost" 
                size="icon"
                onClick={handleArchive}
                disabled={isLoading}
                title="Archive"
              >
                <Archive className="h-4 w-4" />
              </Button>
              
              <Button 
                variant="ghost" 
                size="icon"
                onClick={handleDelete}
                disabled={isLoading}
                title="Delete"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
              
              <Button 
                variant="ghost" 
                size="icon"
                disabled={isLoading}
                title="More actions"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </div>
          </>
        )}
      </div>
      
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground capitalize">
          {folder}
        </span>
      </div>
    </div>
  );
}
