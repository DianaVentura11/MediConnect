# MediConnect

**Plataforma web para la gestión y organización de información médica.**

🌐 **Aplicación web:** https://mediconnect-jgbg.onrender.com

📁 **Repositorio:** https://github.com/DianaVentura11/MediConnect

---

## 📌 Descripción

MediConnect es un sistema web desarrollado para facilitar la gestión y organización de pacientes, especialistas y citas médicas.

La plataforma integra diferentes módulos para la administración de usuarios, gestión de citas, consulta de hospitales mediante un mapa interactivo y un asistente de inteligencia artificial que utiliza conocimientos relacionados con Prolog.

El sistema cuenta con interfaces diferenciadas para pacientes, especialistas y administradores.

## 🎯 Objetivo

Desarrollar una plataforma web que permita mejorar la organización y administración de información médica, facilitando la interacción entre pacientes, especialistas y administradores mediante herramientas digitales.

## ✨ Funcionalidades principales

- **Pacientes:** registro, inicio de sesión y administración de información.
- **Especialistas:** módulo para la gestión de especialistas.
- **Administradores:** panel para administrar usuarios y especialistas.
- **Citas médicas:** organización y gestión de citas presenciales.
- **Asistente de IA (MediBot):** asistente de apoyo integrado con conocimientos desarrollados en Prolog.
- **Mapa de hospitales:** visualización de hospitales mediante un mapa interactivo y datos geográficos GeoJSON.
- **Generación de PDF:** creación de documentos y reportes.
- **Correos electrónicos:** envío de notificaciones mediante configuración SMTP.
- **Autenticación:** protección de rutas y sesiones mediante JWT.

## 🛠️ Tecnologías utilizadas

### Frontend
- HTML5
- CSS3
- JavaScript
- Leaflet
- GeoJSON

### Backend
- Node.js
- Express
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- BcryptJS
- Nodemailer
- PDFKit

### Inteligencia artificial
- Prolog
- SWI-Prolog

### Servicios y herramientas
- MongoDB Atlas
- Render
- Git
- GitHub
- Visual Studio Code

## 📂 Estructura del proyecto


MediConnect/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   ├── database.js
│   │   │   └── email.js
│   │   │
│   │   ├── controllers/
│   │   │   ├── adminController.js
│   │   │   ├── asistenteController.js
│   │   │   ├── citaController.js
│   │   │   ├── correoController.js
│   │   │   ├── pdfController.js
│   │   │   └── usuarioController.js
│   │   │
│   │   ├── middleware/
│   │   │   └── auth.js
│   │   │
│   │   ├── models/
│   │   │   ├── cita.js
│   │   │   ├── Horario.js
│   │   │   └── Usuario.js
│   │   │
│   │   ├── prolog/
│   │   │   ├── MediBot.pl
│   │   │   └── pruebaProlog.js
│   │   │
│   │   ├── routes/
│   │   │   ├── adminRoutes.js
│   │   │   ├── asistenteRoutes.js
│   │   │   ├── citaRoutes.js
│   │   │   ├── pdfRoutes.js
│   │   │   └── usuarioRoutes.js
│   │   │
│   │   ├── app.js
│   │   └── crearAdministrador.js
│   │
│   └── package.json
│
├── frontend/
│   ├── css/
│   │   ├── admin.css
│   │   ├── asistente.css
│   │   ├── especialista.css
│   │   ├── estilo.css
│   │   └── paciente.css
│   │
│   ├── datos/
│   │   └── hospitales.geojson
│   │
│   ├── html/
│   │   ├── administrador.html
│   │   ├── especialista.html
│   │   ├── index.html
│   │   ├── paciente.html
│   │   └── gatito.jpg
│   │
│   └── js/
│       ├── admin.js
│       ├── asistente.js
│       ├── especialista.js
│       ├── mapa-inicio.js
│       ├── paciente.js
│       ├── script.js
│       └── sesion.js
│
├── .gitignore
└── README.md


## ⚙️ Instalación y configuración

### 1. Clonar el repositorio

git clone https://github.com/DianaVentura11/MediConnect.git


### 2. Entrar al proyecto

cd MediConnect

### 3. Instalar dependencias

cd backend
npm install

### 4. Configurar variables de entorno

Crear un archivo `.env` dentro de la carpeta `backend` con las variables necesarias:

```env
PORT=3000
MONGODB_URI=
JWT_SECRET=
SMTP_HOST=
SMTP_PORT=
SMTP_SECURE=
SMTP_USER=
SMTP_PASS=
SMTP_FROM=
```

Completar cada variable con los valores correspondientes.


### 5. Ejecutar el proyecto

Para iniciar el servidor en modo desarrollo:

npm run dev

Para iniciar normalmente:

npm start

### 6. Acceder al sistema

Abrir el navegador e ingresar a:

http://localhost:3000


## ☁️ Despliegue

MediConnect se encuentra publicado en Render y utiliza MongoDB Atlas como servicio de base de datos.

- **Plataforma de despliegue:** Render.
- **Base de datos:** MongoDB Atlas.
- **Repositorio:** GitHub.

🌐 **Enlace de acceso:** https://mediconnect-jgbg.onrender.com

## 🔐 Seguridad

El sistema implementa mecanismos de autenticación mediante JSON Web Token (JWT), protección de contraseñas con BcryptJS y configuración de credenciales mediante variables de entorno.

## 👩‍💻 Proyecto académico presentado por:
+ Castillo Cenobio José Ángel 
+ González Ventura Diana Isabel
+ Orta Pedroza Andrea Elizabeth



**GitHub:** [DianaVentura11/MediConnect](https://github.com/DianaVentura11/MediConnect)

---

*MedConnect - Conectando tecnología y organización.* 🩷
