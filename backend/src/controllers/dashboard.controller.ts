import { Request, Response } from 'express';
import Appointment from '../models/Appointment';
import Client from '../models/Client';
import Service from '../models/Service';
import User from '../models/User';
import { asyncHandler } from '../middleware/async';

export const stats = asyncHandler(async (_req: Request, res: Response) => {
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Lima' });
  const [clients, users, services, todayCount, byStatus, recent] = await Promise.all([
    Client.countDocuments(),
    User.countDocuments(),
    Service.countDocuments(),
    Appointment.countDocuments({ date: today }),
    Appointment.aggregate([{ $group: { _id: '$status', total: { $sum: 1 } } }]),
    Appointment.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('client', 'name')
      .populate('service', 'name price'),
  ]);
  res.json({ clients, users, services, todayAppointments: todayCount, byStatus, recent });
});