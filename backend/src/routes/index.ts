import { Router } from 'express';
import { protect, restrictTo } from '../middleware/auth';
import * as auth from '../controllers/auth.controller';
import * as appt from '../controllers/appointment.controller';
import { stats } from '../controllers/dashboard.controller';
import { crud } from '../controllers/crud';
import Client from '../models/Client';
import Service from '../models/Service';

const router = Router();
const admin = restrictTo('admin');

// Auth
router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.get('/auth/me', protect, auth.me);

// Usuarios (admin)
router.get('/users', protect, admin, auth.listUsers);

// Servicios (todos pueden ver, solo admin modifica)
const services = crud(Service, ['name', 'description']);
router.get('/services', protect, services.list);
router.get('/services/:id', protect, services.getOne);
router.post('/services', protect, admin, services.create);
router.put('/services/:id', protect, admin, services.update);
router.delete('/services/:id', protect, admin, services.remove);

// Clientes (admin)
const clients = crud(Client, ['name', 'email', 'phone']);
router.get('/clients', protect, admin, clients.list);
router.get('/clients/:id', protect, admin, clients.getOne);
router.post('/clients', protect, admin, clients.create);
router.put('/clients/:id', protect, admin, clients.update);
router.delete('/clients/:id', protect, admin, clients.remove);

// Citas
router.get('/appointments', protect, appt.list);
router.get('/appointments/:id', protect, appt.getOne);
router.post('/appointments', protect, appt.create);
router.put('/appointments/:id', protect, admin, appt.update);
router.patch('/appointments/:id/status', protect, appt.updateStatus);
router.delete('/appointments/:id', protect, admin, appt.remove);

// Dashboard (admin)
router.get('/dashboard/stats', protect, admin, stats);

export default router;