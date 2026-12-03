import type { JwtPayload } from 'jsonwebtoken';


declare global {
  namespace Express {
    interface UserPayload {
      id: number;
      role: "attendee" | "organizer";
    }

    interface Request {
      user?: UserPayload;
    }
  }
}

export {};