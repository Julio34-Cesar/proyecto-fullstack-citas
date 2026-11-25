import { Model } from 'mongoose';
import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/async';

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const crud = (M: Model<any>, searchFields: string[]) => ({
  list: asyncHandler(async (req: Request, res: Response) => {
    const q = req.query.q as string | undefined;
    const filter = q
      ? { $or: searchFields.map((f) => ({ [f]: new RegExp(escapeRegex(q), 'i') })) }
      : {};
    res.json(await M.find(filter).sort({ createdAt: -1 }));
  }),
  getOne: asyncHandler(async (req: Request, res: Response) => {
    const item = await M.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'No encontrado' });
    res.json(item);
  }),
  create: asyncHandler(async (req: Request, res: Response) => {
    res.status(201).json(await M.create(req.body));
  }),
  update: asyncHandler(async (req: Request, res: Response) => {
    const item = await M.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) return res.status(404).json({ message: 'No encontrado' });
    res.json(item);
  }),
  remove: asyncHandler(async (req: Request, res: Response) => {
    const item = await M.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: 'No encontrado' });
    res.json({ message: 'Eliminado correctamente' });
  }),
});