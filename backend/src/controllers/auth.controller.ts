import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Client from '../models/Client';
import { asyncHandler } from '../middleware/async';

const signToken = (id: string, role: string) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET as string, { expiresIn: 60 * 60 * 24 });

export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Nombre, email y contraseña son obligatorios' });
  }
  // El rol siempre es "client": el admin se crea con el seed
  const user = await User.create({ name, email, password, role: 'client' });
  await Client.create({ name, email, user: user._id });
  res.status(201).json({
    token: signToken(user.id, user.role),
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ message: 'Email y contraseña son obligatorios' });
  }
  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: 'Credenciales incorrectas' });
  }
  res.json({
    token: signToken(user.id, user.role),
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
});

export const me = asyncHandler(async (req: any, res: Response) => {
  const u = req.user;
  res.json({ id: u.id, name: u.name, email: u.email, role: u.role });
});

export const listUsers = asyncHandler(async (_req: Request, res: Response) => {
  res.json(await User.find().sort({ createdAt: -1 }));
});