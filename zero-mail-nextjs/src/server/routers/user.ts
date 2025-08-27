import { z } from 'zod';
import { router, protectedProcedure } from '../trpc';

export const userRouter = router({
  // Get user profile
  getProfile: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.prisma.user.findUnique({
      where: { id: ctx.session.user.id },
      include: {
        userSettings: true,
        connections: true,
      },
    });

    return user;
  }),

  // Get user settings
  getSettings: protectedProcedure.query(async ({ ctx }) => {
    const settings = await ctx.prisma.userSettings.findUnique({
      where: { userId: ctx.session.user.id },
    });

    return settings?.settings || null;
  }),

  // Update user settings
  updateSettings: protectedProcedure
    .input(
      z.object({
        settings: z.record(z.any()),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { settings } = input;

      const updatedSettings = await ctx.prisma.userSettings.upsert({
        where: { userId: ctx.session.user.id },
        create: {
          userId: ctx.session.user.id,
          settings,
        },
        update: {
          settings,
        },
      });

      return updatedSettings;
    }),

  // Get user connections
  getConnections: protectedProcedure.query(async ({ ctx }) => {
    const connections = await ctx.prisma.connection.findMany({
      where: { userId: ctx.session.user.id },
      orderBy: { createdAt: 'desc' },
    });

    return connections;
  }),

  // Update user profile
  updateProfile: protectedProcedure
    .input(
      z.object({
        name: z.string().optional(),
        customPrompt: z.string().optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const { name, customPrompt } = input;

      const updatedUser = await ctx.prisma.user.update({
        where: { id: ctx.session.user.id },
        data: {
          ...(name && { name }),
          ...(customPrompt !== undefined && { customPrompt }),
        },
      });

      return updatedUser;
    }),

  // Delete user account
  deleteAccount: protectedProcedure.mutation(async ({ ctx }) => {
    // Delete user and all related data (cascade should handle most of it)
    await ctx.prisma.user.delete({
      where: { id: ctx.session.user.id },
    });

    return { success: true };
  }),
});
