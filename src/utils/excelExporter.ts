import ExcelJS from "exceljs";

/** "#RRGGBB" -> "FFRRGGBB" */
const toARGB = (hex: string) => ("FF" + hex.replace("#", "").toUpperCase());

type RowObj = Record<string, any>;

export async function exportToExcel(
  data: RowObj[],
  filePath = "oportunidades.xlsx"
) {
  // 1) Narrowing fuerte para evitar data[0] undefined
  if (!Array.isArray(data) || data.length === 0) {
    throw new Error("No hay datos para exportar");
  }

  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Factoring");

  // 2) Derivar headers de forma segura
  const firstRow = data[0] as RowObj;
  const headers: string[] = Object.keys(firstRow);

  ws.columns = headers.map((key) => ({ header: key, key }));

  // 3) Agregar filas tal cual (sin cambiar formatos)
  for (const item of data) {
    ws.addRow(item);
  }

  // 4) Freeze y autofiltro
  ws.views = [{ state: "frozen", ySplit: 1 }];
  ws.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: headers.length },
  };

  // 5) Colores por grupo
  const COLORS = {
    lightBlue: "#B7DEE8",
    orange: "#F9A65A",
    khaki: "#CDBB8D",
    darkGray: "#666666",
    olive: "#B7C26D",
    lightGreen: "#C4D79B",
    lavender: "#C9C3E6",
    green: "#00B050",
  };

  // Nota: permitir undefined en el valor del map evita que TS se queje al indexar
  const groups: Record<string, string | undefined> = {};

  [
    "OportunidadID",
    "Cliente",
    "RazonSocial",
    "Descripcion",
    "RUC",
    "Rubro",
    "Actividades",
    "EstadoFactoring",
    "RatingFactoring",
    "PaginaWeb",
    "MontoTotal",
    "PorcentajeFinanciado",
    "FechaDePago",
    "CierreDeSubasta",
    "PagoAsegurado",
  ].forEach((k) => (groups[k] = COLORS.lightBlue));

  ["Moneda", "TipoInversion"].forEach((k) => (groups[k] = COLORS.orange));

  [
    "FacturasPendientesSinRetraso",
    "FacturasPendientesConRetraso",
    "FacturasPagadasSinRetraso",
    "FacturasPagadasConRetraso",
    "TotalFacturas",
    "PromedioDiasRetrasoHistorico",
    "PromedioDiasRetrasoUlt3Meses",
    "MontoGestionadoTotal",
    "MontoRetrasado",
    "MontoSinRetraso",
  ].forEach((k) => (groups[k] = COLORS.khaki));

  ["DeudaSinRetraso", "DeudaConRetraso", "DeudaTotal", "MonedaDeuda"].forEach(
    (k) => (groups[k] = COLORS.darkGray)
  );

  ["InteresMensual", "InteresAnual"].forEach((k) => (groups[k] = COLORS.olive));
  ["Riesgo"].forEach((k) => (groups[k] = COLORS.lightGreen));
  ["Plazo (días)"].forEach((k) => (groups[k] = COLORS.lavender));
  [
    "Rendimiento del período (ret_term)",
    "Profit_1000",
    "ROI anualizado",
    "Tasa_corte",
    "VAN_1000",
    "Días_a_cierre",
  ].forEach((k) => (groups[k] = COLORS.green));

  // 6) Estilo de la fila de cabecera (key siempre string con default "")
  const headerRow = ws.getRow(1);
  headerRow.height = 22;

  headerRow.eachCell((cell, colNumber) => {
    const key: string = headers[colNumber - 1] ?? ""; // <- evita undefined
    const bg = groups[key] ?? COLORS.lightBlue;
    const isDark = [COLORS.darkGray, COLORS.green, COLORS.orange].includes(bg);

    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: toARGB(bg) },
    };
    cell.font = {
      bold: true,
      color: { argb: toARGB(isDark ? "#FFFFFF" : "#000000") },
      name: "Calibri",
      size: 11,
    };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = {
      top: { style: "thin" },
      left: { style: "thin" },
      bottom: { style: "thin" },
      right: { style: "thin" },
    };
  });

  // 7) Auto-ancho seguro (usa getColumn, que no es opcional)
  for (let i = 1; i <= headers.length; i++) {
    const col = ws.getColumn(i);
    let maxLen = String(headers[i - 1] ?? "").length;

    col.eachCell({ includeEmpty: false }, (cell, rowNumber) => {
      if (rowNumber === 1) return;
      const v = cell.value as any;
      let text = "";
      if (v == null) text = "";
      else if (typeof v === "string" || typeof v === "number" || typeof v === "boolean")
        text = String(v);
      else if (typeof v === "object") {
        if ("text" in v && typeof (v as any).text === "string") text = (v as any).text;
        else if ("richText" in v && Array.isArray((v as any).richText))
          text = (v as any).richText.map((t: any) => t.text ?? "").join("");
        else text = JSON.stringify(v);
      }
      if (text.length > maxLen) maxLen = text.length;
    });

    col.width = Math.min(Math.max(maxLen + 2, 12), 10);
  }

  await wb.xlsx.writeFile(filePath);
  console.log(`✔ Archivo generado: ${filePath}`);
}
