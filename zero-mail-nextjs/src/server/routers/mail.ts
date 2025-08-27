import { z } from 'zod';
import { router, protectedProcedure, activeConnectionProcedure } from '../trpc';
import { TRPCError } from '@trpc/server';
import { gmail_v1, google } from 'googleapis';

// Types for Gmail API responses
interface EmailThread {
  id: string;
  snippet: string;
  historyId: string;
  messages: EmailMessage[];
}

interface EmailMessage {
  id: string;
  threadId: string;
  snippet: string;
  payload: {
    headers: Array<{ name: string; value: string }>;
    body?: {
      data?: string;
      size: number;
    };
    parts?: any[];
  };
  internalDate: string;
  labelIds?: string[];
}

interface ThreadListResponse {
  threads: Array<{
    id: string;
    historyId: string;
    snippet?: string;
  }>;
  nextPageToken?: string;
  resultSizeEstimate?: number;
}

// Helper function to create Gmail client
function createGmailClient(accessToken: string) {
  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({ access_token: accessToken });
  return google.gmail({ version: 'v1', auth: oauth2Client });
}

// Helper function to decode base64 content
function decodeBase64(data: string): string {
  try {
    return Buffer.from(data, 'base64').toString('utf-8');
  } catch (error) {
    console.error('Error decoding base64:', error);
    return '';
  }
}

// Helper function to extract email content
function extractEmailContent(message: EmailMessage): string {
  if (message.payload.body?.data) {
    return decodeBase64(message.payload.body.data);
  }
  
  if (message.payload.parts) {
    for (const part of message.payload.parts) {
      if (part.mimeType === 'text/plain' && part.body?.data) {
        return decodeBase64(part.body.data);
      }
    }
    
    for (const part of message.payload.parts) {
      if (part.mimeType === 'text/html' && part.body?.data) {
        return decodeBase64(part.body.data);
      }
    }
  }
  
  return message.snippet || '';
}

export const mailRouter = router({
  // Get list of email threads
  listThreads: activeConnectionProcedure
    .input(
      z.object({
        folder: z.string().default('inbox'),
        q: z.string().optional(),
        maxResults: z.number().min(1).max(100).default(50),
        pageToken: z.string().optional(),
        labelIds: z.array(z.string()).optional(),
      })
    )
    .query(async ({ ctx, input }) => {
      const { activeConnection } = ctx;
      const { folder, q, maxResults, pageToken, labelIds } = input;

      try {
        const gmail = createGmailClient(activeConnection.accessToken!);
        
        // Build query
        let query = '';
        if (folder === 'inbox') query = 'in:inbox';
        else if (folder === 'sent') query = 'in:sent';
        else if (folder === 'drafts') query = 'in:drafts';
        else if (folder === 'trash') query = 'in:trash';
        else if (folder === 'spam') query = 'in:spam';
        else if (folder === 'starred') query = 'is:starred';
        else if (folder === 'important') query = 'is:important';
        else if (folder === 'unread') query = 'is:unread';
        
        if (q) {
          query = query ? `${query} ${q}` : q;
        }

        const response = await gmail.users.threads.list({
          userId: 'me',
          q: query || undefined,
          maxResults,
          pageToken,
          labelIds,
        });

        return {
          threads: response.data.threads || [],
          nextPageToken: response.data.nextPageToken,
          resultSizeEstimate: response.data.resultSizeEstimate,
        };
      } catch (error: any) {
        console.error('Error listing threads:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to list email threads',
          cause: error,
        });
      }
    }),

  // Get a specific email thread
  getThread: activeConnectionProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ ctx, input }) => {
      const { activeConnection } = ctx;
      const { id } = input;

      try {
        const gmail = createGmailClient(activeConnection.accessToken!);
        
        const response = await gmail.users.threads.get({
          userId: 'me',
          id,
          format: 'full',
        });

        const thread = response.data;
        
        // Process messages to extract content
        const processedMessages = thread.messages?.map((message) => ({
          ...message,
          content: extractEmailContent(message as EmailMessage),
        }));

        return {
          ...thread,
          messages: processedMessages,
        };
      } catch (error: any) {
        console.error('Error getting thread:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to get email thread',
          cause: error,
        });
      }
    }),

  // Send an email
  sendEmail: activeConnectionProcedure
    .input(
      z.object({
        to: z.array(z.object({ email: z.string(), name: z.string().optional() })),
        subject: z.string(),
        body: z.string(),
        cc: z.array(z.object({ email: z.string(), name: z.string().optional() })).optional(),
        bcc: z.array(z.object({ email: z.string(), name: z.string().optional() })).optional(),
        threadId: z.string().optional(),
        replyToMessageId: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { activeConnection } = ctx;
      const { to, subject, body, cc, bcc, threadId, replyToMessageId } = input;

      try {
        const gmail = createGmailClient(activeConnection.accessToken!);

        // Create email message
        const toHeader = to.map(recipient => 
          recipient.name ? `${recipient.name} <${recipient.email}>` : recipient.email
        ).join(', ');
        
        const ccHeader = cc?.map(recipient => 
          recipient.name ? `${recipient.name} <${recipient.email}>` : recipient.email
        ).join(', ');
        
        const bccHeader = bcc?.map(recipient => 
          recipient.name ? `${recipient.name} <${recipient.email}>` : recipient.email
        ).join(', ');

        let emailContent = `To: ${toHeader}\r\n`;
        if (ccHeader) emailContent += `Cc: ${ccHeader}\r\n`;
        if (bccHeader) emailContent += `Bcc: ${bccHeader}\r\n`;
        emailContent += `Subject: ${subject}\r\n`;
        emailContent += `Content-Type: text/html; charset=utf-8\r\n\r\n`;
        emailContent += body;

        // Encode the email in base64
        const encodedEmail = Buffer.from(emailContent).toString('base64url');

        const sendRequest: any = {
          userId: 'me',
          requestBody: {
            raw: encodedEmail,
          },
        };

        if (threadId) {
          sendRequest.requestBody.threadId = threadId;
        }

        const response = await gmail.users.messages.send(sendRequest);

        return {
          success: true,
          messageId: response.data.id,
          threadId: response.data.threadId,
        };
      } catch (error: any) {
        console.error('Error sending email:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to send email',
          cause: error,
        });
      }
    }),

  // Mark threads as read/unread
  markAsRead: activeConnectionProcedure
    .input(z.object({ threadIds: z.array(z.string()) }))
    .mutation(async ({ ctx, input }) => {
      const { activeConnection } = ctx;
      const { threadIds } = input;

      try {
        const gmail = createGmailClient(activeConnection.accessToken!);
        
        for (const threadId of threadIds) {
          await gmail.users.threads.modify({
            userId: 'me',
            id: threadId,
            requestBody: {
              removeLabelIds: ['UNREAD'],
            },
          });
        }

        return { success: true };
      } catch (error: any) {
        console.error('Error marking as read:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to mark threads as read',
          cause: error,
        });
      }
    }),

  markAsUnread: activeConnectionProcedure
    .input(z.object({ threadIds: z.array(z.string()) }))
    .mutation(async ({ ctx, input }) => {
      const { activeConnection } = ctx;
      const { threadIds } = input;

      try {
        const gmail = createGmailClient(activeConnection.accessToken!);
        
        for (const threadId of threadIds) {
          await gmail.users.threads.modify({
            userId: 'me',
            id: threadId,
            requestBody: {
              addLabelIds: ['UNREAD'],
            },
          });
        }

        return { success: true };
      } catch (error: any) {
        console.error('Error marking as unread:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to mark threads as unread',
          cause: error,
        });
      }
    }),

  // Archive threads
  archiveThreads: activeConnectionProcedure
    .input(z.object({ threadIds: z.array(z.string()) }))
    .mutation(async ({ ctx, input }) => {
      const { activeConnection } = ctx;
      const { threadIds } = input;

      try {
        const gmail = createGmailClient(activeConnection.accessToken!);
        
        for (const threadId of threadIds) {
          await gmail.users.threads.modify({
            userId: 'me',
            id: threadId,
            requestBody: {
              removeLabelIds: ['INBOX'],
            },
          });
        }

        return { success: true };
      } catch (error: any) {
        console.error('Error archiving threads:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to archive threads',
          cause: error,
        });
      }
    }),

  // Delete threads
  deleteThreads: activeConnectionProcedure
    .input(z.object({ threadIds: z.array(z.string()) }))
    .mutation(async ({ ctx, input }) => {
      const { activeConnection } = ctx;
      const { threadIds } = input;

      try {
        const gmail = createGmailClient(activeConnection.accessToken!);
        
        for (const threadId of threadIds) {
          await gmail.users.threads.modify({
            userId: 'me',
            id: threadId,
            requestBody: {
              addLabelIds: ['TRASH'],
            },
          });
        }

        return { success: true };
      } catch (error: any) {
        console.error('Error deleting threads:', error);
        throw new TRPCError({
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to delete threads',
          cause: error,
        });
      }
    }),

  // Get user's Gmail labels
  getLabels: activeConnectionProcedure.query(async ({ ctx }) => {
    const { activeConnection } = ctx;

    try {
      const gmail = createGmailClient(activeConnection.accessToken!);
      
      const response = await gmail.users.labels.list({
        userId: 'me',
      });

      return response.data.labels || [];
    } catch (error: any) {
      console.error('Error getting labels:', error);
      throw new TRPCError({
        code: 'INTERNAL_SERVER_ERROR',
        message: 'Failed to get labels',
        cause: error,
      });
    }
  }),
});
