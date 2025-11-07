import { getAllOpportunities } from "./services/opportunities.js";
import { getClientDetail } from "./services/clientDetails.js";
import { exportToExcel } from "./utils/excelExporter.js";

function daysDiffFromToday(toISO: string): number {
  const target = new Date(toISO);
  const now = new Date();
  return (target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24);
}

async function main() {
  const opportunities = await getAllOpportunities();

  const enriched = await Promise.all(
    opportunities.map(async (op) => {
 const client = await getClientDetail(op._id);

const historic = client?.historic ?? {
  to_pay: { without_delay: 0, delay: 0, total: 0 },
  paid: { without_delay: 0, delay: 0, total: 0 },
  total: { without_delay: 0, delay: 0, total: 0 },
  amount_in_charge: { without_delay: 0, delay: 0, total: 0 },
  debt_without_delay: 0,
  late_debt: 0,
  total_debt: 0,
  currency: '',
};

// Tasas base
      const tasaMensual = Number(op.financing_interest_rate ?? 0); // ej: 0.02 = 2% mensual
      const tasaAnualEf = Math.pow(1 + tasaMensual, 12) - 1;       // decimal

      // Plazos
      const plazoDiasRaw = daysDiffFromToday(op.payment_date);      // futuro: >0

      // Para métricas de retorno, no usamos días negativos
      const plazoDias = Math.max(0, plazoDiasRaw);

      // Tasa de corte por moneda
      const moneda = op.currency?.toUpperCase?.() ?? "";
      const tasaCorte = moneda === "PEN" ? 0.12 : 0.08;

      // Rendimiento del período (ret_term) = (1 + IA)^(plazo/365) - 1
      const retTerm = plazoDias > 0 ? Math.pow(1 + tasaAnualEf, plazoDias / 365) - 1 : 0;

      // Profit_1000 = 1000 * ret_term
      const profit1000 = 1000 * retTerm;

      // ROI anualizado = (1 + ret_term)^(365/plazo) - 1
      const roiAnualizado = plazoDias > 0 ? Math.pow(1 + retTerm, 365 / plazoDias) - 1 : 0;

      // VAN_1000 = -1000 + 1000*(1+ret_term) / (1+tasa_corte)^(plazo/365)
      const van1000 =
        plazoDias > 0
          ? -1000 + (1000 * (1 + retTerm)) / Math.pow(1 + tasaCorte, plazoDias / 365)
          : -1000;

return {
  OportunidadID: op._id,
  Cliente: client?.trade_name ?? op.client.trade_name,
  RazonSocial: client?.name ?? op.client.name,
  Descripcion: client?.business_details?.replace(/<[^>]+>/g, '') ?? '',
  RUC: client?.ruc ?? '',
  Rubro: client?.business_industry ?? '',
  Actividades: client?.economic_activity?.join('; ') ?? '',
  EstadoFactoring: client?.factoring_status ?? '',
  RatingFactoring: client?.factoring_rating ?? '',
  PaginaWeb: client?.web_page ?? '',
  MontoTotal: op.target_amount,
  PorcentajeFinanciado: `${op.percentage_financed.toFixed(2)}%`,
  FechaDePago: op.payment_date.split('T')[0],
  CierreDeSubasta: op.to_close_at.split('T')[0],
  PagoAsegurado: op.promotion_warranty_applied ? 'Sí' : 'No',
  Moneda: op.currency,
  TipoInversion: op.product, 
  FacturasPendientesSinRetraso: historic.to_pay.without_delay,
  FacturasPendientesConRetraso: historic.to_pay.delay,
  FacturasPagadasSinRetraso: historic.paid.without_delay,
  FacturasPagadasConRetraso: historic.paid.delay,
  TotalFacturas: historic.total.total,
  PromedioDiasRetrasoHistorico: historic.paid.average_days_late ?? 0,
  PromedioDiasRetrasoUlt3Meses: historic.paid.average_days_late_last_three_months ?? 0,
  MontoGestionadoTotal: historic.amount_in_charge.total,
  MontoRetrasado: historic.amount_in_charge.delay,
  MontoSinRetraso: historic.amount_in_charge.without_delay,
  DeudaSinRetraso: historic.debt_without_delay,
  DeudaConRetraso: historic.late_debt,
  DeudaTotal: historic.total_debt,
  MonedaDeuda: historic.currency,
  InteresMensual: `${(op.financing_interest_rate * 100).toFixed(2)}%`,
  InteresAnual: `${((Math.pow(1 + op.financing_interest_rate, 12) - 1) * 100).toFixed(2)}%`,
  Riesgo: op.client.rating,
 "Plazo (días)": Number(plazoDias.toFixed(2)),                         // max(0, FechaDePago - hoy)
 "Rendimiento del período (ret_term)": Number(retTerm.toFixed(6)),
 "Profit_1000": Number(profit1000.toFixed(2)),
 "ROI anualizado": Number(roiAnualizado.toFixed(6)),
 "Tasa_corte": Number(tasaCorte.toFixed(6)),                           // IF(PEN,0.12,0.08)
 "VAN_1000": Number(van1000.toFixed(2)),};
    })
  );

const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
const filename = `prestamype_oportunidades_${timestamp}.xlsx`;
await exportToExcel(enriched, filename);
}

main().catch((error) => {
  console.error("❌ Error en la ejecución:", error);
});
