/// <reference types="express-serve-static-core" />
import type { Profile } from './database';

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        email?: string;
        profile?: Profile;
      };
    }
  }
}

// Export empty object to make this a module (required for declaration merging)
export {};
