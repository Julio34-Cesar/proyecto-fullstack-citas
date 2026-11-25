import { Response } from 'express';
import Appointment from '../models/Appointment';
import Client from '../models/Client';
import { asyncHandler } from '../middleware/async';

const populate = (q: any) =>
  q.populate('client', 'name email phone user').populate('service', 'name price durationMin');

export const list = asyncHandler(async (req: any, res: Response) => {
  const { status, date } = req.query;
  const filter: any = {};
  if (status) filter.status = status;
  if (date) filter.date = date;
  if (req.user.role === 'client') {
    const me = await Client.findOne({ user: req.user._id });
    filter.client = me?._id ?? null;
  }
  res.json(await populate(Appointment.find(filter).sort({ date: -1, time: -1 })));
});

export const getOne = asyncHandler(async (req: any, res: Response) => {
  const appt: any = await populate(Appointment.findById(req.params.id));
  if (!appt) return res.status(404).json({ message: 'Cita no encontrada' });
  if (req.user.role === 'client' && appt.client?.user?.toString() !== req.user.id) {
    return res.status(403).json({ message: 'No tienes permiso' });
  }
  res.json(appt);
});

export const create = asyncHandler(async (req: any, res: Response) => {
  const { service, date, time, notes } = req.body;
  let clientId = req.body.client;

  if (req.user.role === 'client') {
    const me = await Client.findOne({ user: req.user._id });
    if (!me) return res.status(400).json({ message: 'Perfil de cliente no encontrado' });
    clientId = me._id;
  }
  if (!clientId || !service || !date || !time) {
    return res.status(400).json({ message: 'Cliente, servicio, fecha y hora son obligatorios' });
  }
  // La fecha debe ser futura (hora de Lima, UTC-5)
  if (new Date(`${date}T${time}:00-05:00`) < new Date()) {
    return res.status(400).json({ message: 'La fecha y hora deben ser futuras' });
  }
  const busy = await Appointment.findOne({ date, time, status: { $ne: 'cancelada' } });
  if (busy) return res.status(409).json({ message: 'Ya existe una cita en ese horario' });

  const appt = await Appointment.create({ client: clientId, service, date, time, notes });
  res.status(201).json(appt);
});

export const update = asyncHandler(async (req: any, res: Response) => {
  const appt = await Appointment.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!appt) return res.status(404).json({ message: 'Cita no encontrada' });
  res.json(appt);
});

export const updateStatus = asyncHandler(async (req: any, res: Response) => {
  const { status } = req.body;
  const appt: any = await Appointment.findById(req.params.id).populate('client', 'user');
  if (!appt) return res.status(404).json({ message: 'Cita no encontrada' });

  if (req.user.role === 'client') {
    const owns = appt.client?.user?.toString() === req.user.id;
    if (!owns || status !== 'cancelada') {
      return res.status(403).json({ message: 'Solo puedes cancelar tus propias citas' });
    }
  }
  appt.status = status;
  await appt.save();
  res.json(appt);
});

export const remove = asyncHandler(async (req: any, res: Response) => {
  const appt = await Appointment.findByIdAndDelete(req.params.id);
  if (!appt) return res.status(404).json({ message: 'Cita no encontrada' });
  res.json({ message: 'Cita eliminada' });
});