import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User';
import Service from './models/Service';

(async () => {
  await mongoose.connect(process.env.MONGO_URI as string);

  const email = process.env.ADMIN_EMAIL as string;
  if (!(await User.findOne({ email }))) {
    await User.create({
      name: 'Administrador',
      email,
      password: process.env.ADMIN_PASSWORD as string,
      role: 'admin',
    });
    console.log('Admin creado:', email);
  } else {
    console.log('El admin ya existe');
  }

  if ((await Service.countDocuments()) === 0) {
    await Service.insertMany([
      { name: 'Consulta general', description: 'Evaluación inicial', durationMin: 30, price: 50 },
      { name: 'Seguimiento', description: 'Control de avance', durationMin: 20, price: 35 },
      { name: 'Evaluación completa', description: 'Revisión detallada', durationMin: 60, price: 90 },
    ]);
    console.log('Servicios de ejemplo creados');
  }
  await mongoose.disconnect();
})();