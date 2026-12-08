const servicioReporte = require('../services/servicioReporte');

// CU11: reporte en JSON o en CSV
const controladorReporte = {
    async generar(req, res) {
        const reporte = await servicioReporte.generar(req.params.tipo, req.query);
        if (req.query.formato === 'csv') {
            const nombre = `reporte-${req.params.tipo}-${reporte.periodo.desde}-a-${reporte.periodo.hasta}.csv`;
            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', `attachment; filename="${nombre}"`);
            return res.send(servicioReporte.convertirCsv(reporte));
        }
        res.json(reporte);
    }
};

module.exports = controladorReporte;
