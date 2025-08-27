import { router } from '../trpc';
import { mailRouter } from './mail';
import { userRouter } from './user';

export const appRouter = router({
  mail: mailRouter,
  user: userRouter,
});

export type AppRouter = typeof appRouter;
