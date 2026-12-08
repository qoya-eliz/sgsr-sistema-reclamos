// DATOS FICTICIOS DE PRUEBA: archivos de evidencia para npm run poblar
const fs = require('fs');
const path = require('path');

const CARPETA_EVIDENCIAS = path.join(__dirname, '..', '..', 'almacen_evidencias');

// JPG de 220x70 con el texto "Evidencia de prueba"
const JPG_BASE64 = [
    '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDABALDA4MChAODQ4SERATGCgaGBYWGDEjJR0oOjM9PDkzODdASFxOQERXRTc4UG1RV19i',
    'Z2hnPk1xeXBkeFxlZ2P/2wBDARESEhgVGC8aGi9jQjhCY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2NjY2Nj',
    'Y2NjY2NjY2P/wAARCABGANwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUF',
    'BAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVW',
    'V1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi',
    '4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAEC',
    'AxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVm',
    'Z2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq',
    '8vP09fb3+Pn6/9oADAMBAAIRAxEAPwDsLW2SeN5JJJyxlkHE7gYDsBwDjoKm+wQ/37j/AMCZP/iqNP8A+Pd/+u0v/oxqtUiUlYq/',
    'YIf79x/4Eyf/ABVH2CH+/cf+BMn/AMVVqimPlXYq/YIf79x/4Eyf/FUfYIf79x/4Eyf/ABVWqKA5V2Kv2CH+/cf+BMn/AMVR9gh/',
    'v3H/AIEyf/FVaooDlXYq/YIf79x/4Eyf/FUfYIf79x/4Eyf/ABVWqKA5V2Kv2CH+/cf+BMn/AMVR9gh/v3H/AIEyf/FVaooDlXYq',
    '/YIf79x/4Eyf/FUfYIf79x/4Eyf/ABVWqKA5V2Kv2CH+/cf+BMn/AMVR9gh/v3H/AIEyf/FVaooDlXYq/YIf79x/4Eyf/FUfYIf7',
    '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'
].join('');

// PDF mínimo de una página con el texto indicado
function crearPdf(texto) {
    const contenido = `BT /F1 18 Tf 72 720 Td (${texto}) Tj ET`;
    const objetos = [
        '<< /Type /Catalog /Pages 2 0 R >>',
        '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
        '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
        `<< /Length ${contenido.length} >>\nstream\n${contenido}\nendstream`,
        '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
    ];
    let pdf = '%PDF-1.4\n';
    const posiciones = [];
    objetos.forEach((objeto, indice) => {
        posiciones.push(pdf.length);
        pdf += `${indice + 1} 0 obj\n${objeto}\nendobj\n`;
    });
    const inicioXref = pdf.length;
    pdf += `xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n`;
    posiciones.forEach((posicion) => {
        pdf += `${String(posicion).padStart(10, '0')} 00000 n \n`;
    });
    pdf += `trailer\n<< /Size ${objetos.length + 1} /Root 1 0 R >>\nstartxref\n${inicioXref}\n%%EOF\n`;
    return Buffer.from(pdf, 'latin1');
}

const CONTENIDO = {
    PDF: crearPdf('Evidencia de prueba - datos ficticios'),
    JPG: Buffer.from(JPG_BASE64, 'base64')
};

// Tamaño en bytes que se registra en la tabla evidencia
function tamanoArchivo(tipo) {
    return CONTENIDO[tipo].length;
}

// Escribe el archivo en almacen_evidencias/
function escribirArchivo(nombre, tipo) {
    fs.writeFileSync(path.join(CARPETA_EVIDENCIAS, nombre), CONTENIDO[tipo]);
}

module.exports = { CARPETA_EVIDENCIAS, tamanoArchivo, escribirArchivo };
