
const PDFDocument = require('pdfkit');
const Cita = require('../models/cita');

// GENERAR COMPROBANTE DE CITA
const generarComprobante = async (req, res) => {

    try {

        const { id } = req.params;

        // Buscar la cita
        const cita = await Cita.findById(id)
            .populate('paciente', 'nombre correo')
            .populate('especialista', 'nombre correo');

        if (!cita) {
            return res.status(404).json({
                mensaje: 'No se encontró la cita.'
            });
        }

        // Verificar que la cita pertenezca al paciente
        if (
            req.usuario.rol === 'paciente' &&
            cita.paciente._id.toString() !== req.usuario.id
        ) {
            return res.status(403).json({
                mensaje: 'No tienes permiso para descargar este comprobante.'
            });
        }

        // Crear documento PDF
        const doc = new PDFDocument({
            size: 'A4',
            margin: 50
        });

        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader(
            'Content-Disposition',
            `attachment; filename=comprobante-cita-${cita._id}.pdf`
        );

        doc.pipe(res);

        // ENCABEZADO
        doc
            .fillColor('#D76B91')
            .fontSize(26)
            .text('MediConnect', { align: 'center' });

        doc
            .fillColor('#777777')
            .fontSize(12)
            .text('Comprobante de cita médica', { align: 'center' });

        doc.moveDown(2);

        // LÍNEA DECORATIVA
        doc
            .strokeColor('#F2B6C9')
            .lineWidth(2)
            .moveTo(50, doc.y)
            .lineTo(545, doc.y)
            .stroke();

        doc.moveDown(2);

        // INFORMACIÓN DEL PACIENTE
        doc
            .fillColor('#D76B91')
            .fontSize(16)
            .text('Datos del paciente');

        doc.moveDown(0.5);

        doc
            .fillColor('#444444')
            .fontSize(12)
            .text(`Nombre: ${cita.paciente.nombre}`)
            .text(`Correo: ${cita.paciente.correo}`);

        doc.moveDown(1.5);

        // INFORMACIÓN DEL ESPECIALISTA
        doc
            .fillColor('#D76B91')
            .fontSize(16)
            .text('Datos del especialista');

        doc.moveDown(0.5);

        doc
            .fillColor('#444444')
            .fontSize(12)
            .text(`Nombre: ${cita.especialista.nombre}`);

        doc.moveDown(1.5);

        // INFORMACIÓN DE LA CITA
        doc
            .fillColor('#D76B91')
            .fontSize(16)
            .text('Información de la cita');

        doc.moveDown(0.5);

        const fecha = new Date(cita.fecha).toLocaleDateString('es-MX', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
            timeZone: 'UTC'
        });

        doc
            .fillColor('#444444')
            .fontSize(12)
            .text(`Folio: ${cita._id}`)
            .text(`Fecha: ${fecha}`)
            .text(`Hora: ${cita.hora}`)
            .text('Tipo: Consulta presencial')
            .text(`Estado: ${cita.estado}`)
            .text(`Motivo: ${cita.motivo || 'No especificado'}`);

        doc.moveDown(3);

        // PIE DE PÁGINA
        doc
            .fillColor('#D76B91')
            .fontSize(13)
            .text('¡Gracias por confiar en MediConnect!', {
                align: 'center'
            });

        doc
            .fillColor('#999999')
            .fontSize(9)
            .text('Este documento es un comprobante informativo de tu cita.', {
                align: 'center'
            });

        doc.end();

    } catch (error) {

        console.error('Error al generar PDF:', error);

        if (!res.headersSent) {
            res.status(500).json({
                mensaje: 'No se pudo generar el comprobante.'
            });
        }
    }
};

module.exports = {
    generarComprobante
};
