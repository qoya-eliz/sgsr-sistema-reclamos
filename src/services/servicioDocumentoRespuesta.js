const PDFDocument = require('pdfkit');

// RF09: documento PDF de la respuesta visada, sin datos del personal
const ETIQUETAS_DICTAMEN = {
    ATENDIDO: 'Atendido',
    APROBADO_PARCIALMENTE: 'Aprobado parcialmente',
    RECHAZADO: 'Rechazado'
};
const COLOR_TITULO = '#0b3d2e';
const COLOR_SUAVE = '#5d6b78';

// 'AAAA-MM-DD HH:MM:SS' (hora de Perú) → 'DD/MM/AAAA HH:MM'
function formatearFechaHora(valor) {
    const [fecha, hora = ''] = String(valor).split(' ');
    const [anio, mes, dia] = fecha.split('-');
    return `${dia}/${mes}/${anio}${hora ? ' ' + hora.slice(0, 5) : ''}`;
}

function seccion(documento, titulo, texto) {
    documento.moveDown(0.8).fillColor(COLOR_TITULO).font('Helvetica-Bold').fontSize(12).text(titulo);
    documento.moveDown(0.3).fillColor('#000').font('Helvetica').fontSize(11).text(texto, { align: 'justify' });
}

const servicioDocumentoRespuesta = {
    // Devuelve el PDF como Buffer
    generar(datos) {
        return new Promise((resolver, rechazar) => {
            const documento = new PDFDocument({ size: 'A4', margin: 56, info: { Title: `Respuesta ${datos.codigoSeguimiento}` } });
            const partes = [];
            documento.on('data', (parte) => partes.push(parte));
            documento.on('end', () => resolver(Buffer.concat(partes)));
            documento.on('error', rechazar);

            documento.fillColor(COLOR_TITULO).font('Helvetica-Bold').fontSize(16).text('Respuesta a su reclamo');
            documento.fillColor(COLOR_SUAVE).font('Helvetica').fontSize(10)
                .text('Sistema Web de Gestión y Seguimiento de Reclamos');
            documento.moveDown(1).fillColor('#000').fontSize(11);
            documento.font('Helvetica-Bold').text('Código de seguimiento: ', { continued: true })
                .font('Helvetica').text(datos.codigoSeguimiento);
            documento.font('Helvetica-Bold').text('Fecha de registro: ', { continued: true })
                .font('Helvetica').text(formatearFechaHora(datos.fechaRegistro));
            documento.font('Helvetica-Bold').text('Fecha de publicación de la respuesta: ', { continued: true })
                .font('Helvetica').text(formatearFechaHora(datos.fechaPublicacion));

            seccion(documento, 'Resultado del dictamen', ETIQUETAS_DICTAMEN[datos.resultadoDictamen] || datos.resultadoDictamen);
            seccion(documento, 'Fundamentación', datos.fundamentacion);
            seccion(documento, 'Acciones correctivas', datos.accionesCorrectivas || 'No se registraron acciones correctivas.');

            documento.moveDown(2).fillColor(COLOR_SUAVE).fontSize(9)
                .text('Documento generado desde el portal de consulta. Respuesta revisada y visada antes de su publicación.');
            documento.end();
        });
    }
};

module.exports = servicioDocumentoRespuesta;
