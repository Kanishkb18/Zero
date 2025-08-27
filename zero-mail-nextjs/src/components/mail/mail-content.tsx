'use client';

import { Loader2, Reply, ReplyAll, Forward, Archive, Trash2, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { formatDateTime } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface Message {
  id: string;
  payload: {
    headers: Array<{ name: string; value: string }>;
  };
  snippet: string;
  content?: string;
  internalDate: string;
}

interface Thread {
  id: string;
  messages: Message[];
}

interface MailContentProps {
  thread: Thread | undefined;
  isLoading: boolean;
  onRefresh: () => void;
}

function getHeaderValue(headers: Array<{ name: string; value: string }>, name: string): string {
  const header = headers.find(h => h.name.toLowerCase() === name.toLowerCase());
  return header?.value || '';
}

function MessageContent({ message }: { message: Message }) {
  const from = getHeaderValue(message.payload.headers, 'From');
  const subject = getHeaderValue(message.payload.headers, 'Subject');
  const date = new Date(parseInt(message.internalDate));

  return (
    <div className="border-b p-4 space-y-4">
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${from}`} />
            <AvatarFallback>{from.charAt(0).toUpperCase()}</AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <p className="text-sm font-medium">{from}</p>
            <p className="text-xs text-muted-foreground">{formatDateTime(date)}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Reply className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <Star className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {subject && (
        <h3 className="font-medium text-lg">{subject}</h3>
      )}

      <div className="prose prose-sm max-w-none dark:prose-invert">
        {message.content ? (
          <div dangerouslySetInnerHTML={{ __html: message.content }} />
        ) : (
          <p>{message.snippet}</p>
        )}
      </div>
    </div>
  );
}

export function MailContent({ thread, isLoading, onRefresh }: MailContentProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!thread) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-sm text-muted-foreground">
          Select an email to view its content
        </p>
      </div>
    );
  }

  const lastMessage = thread.messages[thread.messages.length - 1];
  const subject = lastMessage ? getHeaderValue(lastMessage.payload.headers, 'Subject') : '';

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b">
        <div className="space-y-1">
          <h2 className="font-semibold">{subject || 'No Subject'}</h2>
          <p className="text-sm text-muted-foreground">
            {thread.messages.length} message{thread.messages.length !== 1 ? 's' : ''}
          </p>
        </div>
        
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon">
            <Archive className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon">
            <Trash2 className="h-4 w-4" />
          </Button>
          <Separator orientation="vertical" className="h-6 mx-2" />
          <Button variant="ghost" size="icon">
            <Reply className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon">
            <ReplyAll className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon">
            <Forward className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-auto">
        {thread.messages.map((message) => (
          <MessageContent key={message.id} message={message} />
        ))}
      </div>

      {/* Reply Box */}
      <div className="border-t p-4">
        <Button className="w-full justify-start gap-2">
          <Reply className="h-4 w-4" />
          Reply
        </Button>
      </div>
    </div>
  );
}
