import { NextAuthOptions } from 'next-auth';
import { PrismaAdapter } from '@next-auth/prisma-adapter';
import GoogleProvider from 'next-auth/providers/google';
import { prisma } from '@/lib/prisma';

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: [
            'openid',
            'email',
            'profile',
            'https://www.googleapis.com/auth/gmail.readonly',
            'https://www.googleapis.com/auth/gmail.send',
            'https://www.googleapis.com/auth/gmail.modify',
            'https://www.googleapis.com/auth/gmail.compose',
          ].join(' '),
          access_type: 'offline',
          prompt: 'consent',
        },
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: '/auth/login',
    error: '/auth/error',
  },
  callbacks: {
    async jwt({ token, account, user }) {
      // Persist the OAuth access_token and refresh_token to the token right after signin
      if (account && user) {
        token.accessToken = account.access_token;
        token.refreshToken = account.refresh_token;
        token.accessTokenExpires = account.expires_at;
        token.userId = user.id;
        
        // Store the connection information
        if (account.provider === 'google' && account.access_token) {
          await prisma.connection.upsert({
            where: {
              userId_email: {
                userId: user.id,
                email: user.email!,
              },
            },
            create: {
              userId: user.id,
              email: user.email!,
              name: user.name,
              picture: user.image,
              accessToken: account.access_token,
              refreshToken: account.refresh_token,
              scope: account.scope || '',
              providerId: 'google',
              expiresAt: new Date(account.expires_at! * 1000),
            },
            update: {
              accessToken: account.access_token,
              refreshToken: account.refresh_token,
              scope: account.scope || '',
              expiresAt: new Date(account.expires_at! * 1000),
            },
          });
        }
      }

      // Return previous token if the access token has not expired yet
      if (Date.now() < (token.accessTokenExpires as number) * 1000) {
        return token;
      }

      // Access token has expired, try to update it
      return refreshAccessToken(token);
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.userId as string;
        session.accessToken = token.accessToken as string;
        session.refreshToken = token.refreshToken as string;
        session.error = token.error as string | undefined;
      }
      return session;
    },
  },
  events: {
    async signIn({ user, account, profile }) {
      // Initialize user settings on first sign in
      if (user.id) {
        const existingSettings = await prisma.userSettings.findUnique({
          where: { userId: user.id },
        });

        if (!existingSettings) {
          await prisma.userSettings.create({
            data: {
              userId: user.id,
              settings: {
                theme: 'system',
                timezone: 'UTC',
                emailsPerPage: 50,
                markAsReadOnOpen: true,
                showPreview: true,
                enableNotifications: true,
                autoArchive: false,
                undoSendEnabled: true,
                undoSendDelay: 5,
              },
            },
          });
        }
      }
    },
  },
};

async function refreshAccessToken(token: any) {
  try {
    const url = 'https://oauth2.googleapis.com/token';
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      method: 'POST',
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID!,
        client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        grant_type: 'refresh_token',
        refresh_token: token.refreshToken,
      }),
    });

    const refreshedTokens = await response.json();

    if (!response.ok) {
      throw refreshedTokens;
    }

    // Update the connection with new tokens
    if (token.userId) {
      await prisma.connection.updateMany({
        where: {
          userId: token.userId,
          providerId: 'google',
        },
        data: {
          accessToken: refreshedTokens.access_token,
          expiresAt: new Date(Date.now() + refreshedTokens.expires_in * 1000),
        },
      });
    }

    return {
      ...token,
      accessToken: refreshedTokens.access_token,
      accessTokenExpires: Date.now() + refreshedTokens.expires_in * 1000,
      refreshToken: refreshedTokens.refresh_token ?? token.refreshToken,
    };
  } catch (error) {
    console.error('Error refreshing access token:', error);

    return {
      ...token,
      error: 'RefreshAccessTokenError',
    };
  }
}
