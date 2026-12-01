
const transporter = require('../config/email');

const enviarCorreoCitaAprobada = async (cita) => {
    const fecha = new Date(cita.fecha).toLocaleDateString('es-MX', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC'
    });

    const opciones = {
        from: process.env.SMTP_FROM,
        to: cita.paciente.correo,
        subject: '¡Tu cita ha sido aprobada! | MediConnect',
        html: `
            <div style="font-family: Arial; background-color: #fff5f8; padding: 30px;">
                <div style="max-width: 550px; margin: auto; background: white;
                    padding: 30px; border-radius: 15px;">

                    <h1 style="color: #d76b91; text-align: center;">
                        MediConnect ♡
                    </h1>

                    <h2 style="color: #d76b91;">
                        ¡Hola, ${cita.paciente.nombre}!
                    </h2>

                    <p>Nos alegra informarte que tu cita médica ha sido aprobada.</p>

                    <div style="background: #fff0f5; padding: 20px;
                        border-radius: 10px;">
                        <p><strong>Especialista:</strong> ${cita.especialista.nombre}</p>
                        <p><strong>Fecha:</strong> ${fecha}</p>
                        <p><strong>Hora:</strong> ${cita.hora}</p>
                        <p><strong>Tipo:</strong> Consulta presencial</p>
                    </div>

                    <p>
                        Recuerda descargar tu comprobante desde MediConnect
                        y llevarlo contigo el día de tu cita.
                    </p>

                    <p style="text-align: center; color: #d76b91;">
                        ¡Gracias por confiar en nosotros! ♡
                    </p>
                </div>
            </div>
        `
    };

    return transporter.sendMail(opciones);
};

module.exports = { enviarCorreoCitaAprobada };
