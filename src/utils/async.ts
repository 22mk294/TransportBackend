import { NextFunction, Request, RequestHandler, Response } from 'express';

export function envelopperAsynchrone(
  fonction: (req: Request, res: Response, next: NextFunction) => Promise<void>
): RequestHandler {
  return (req, res, next) => {
    void fonction(req, res, next).catch(next);
  };
}
