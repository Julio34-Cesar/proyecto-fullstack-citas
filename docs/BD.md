# Base de datos: MongoDB Atlas

Cluster: clustercitas | Base de datos: citas_db
Conexión: Mongoose, desde la API desplegada en Render (variable de entorno MONGO_URI).

## Colecciones

### users
Campos: name, email, password (hash bcrypt), role (admin | client), createdAt, updatedAt
![users](atlas-users.png)

### clients
Campos: name, phone, email, notes, user (ref a users)
![clients](atlas-clients.png)

### services
Campos: name, description, durationMin, price, active
![services](atlas-services.png)

### appointments
Campos: client (ref), service (ref), date, time, status, notes
![appointments](atlas-appointments.png)

## Evidencia de conexión
La API desplegada responde en https://bookservice-hzq3.onrender.com y las pantallas del panel
y de la plataforma de clientes leen y escriben en estas colecciones.