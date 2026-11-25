import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: any, _req: Request, res: Response, _next: NextFunction) => {
  if (err.name === 'ValidationError') {
    const msg = Object.values(err.errors).map((e: any) => e.message).join(', ');
    return res.status(400).json({ message: msg });
  }
  if (err.code === 11000) return res.status(409).json({ message: 'Ese registro ya existe' });
  if (err.name === 'CastError') return res.status(400).json({ message: 'ID inválido' });
  console.error(err);
  res.status(500).json({ message: 'Error interno del servidor' });
};