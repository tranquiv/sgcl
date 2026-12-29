/**
 * Abre una ventana limpia para imprimir un reporte HTML en formato A4
 * sin depender ni colisionar con el CSS global del dashboard.
 */
export function imprimirReporte({
  titulo = "Reporte SGCL",
  subtitulo = "SGCL · Ciclo Librería",
  ubicacion = "Potrero Guazú · Caazapá · Paraguay",
  meta = [], // [{ label: "Fecha", value: "..." }, ...]
  resumen = [], // [{ label: "Ítems", value: "10" }, ...]
  cuerpoHtml = "", // Tabla u otro HTML ya armado
  firma = "Responsable / Control",
  orientacion = "portrait", // "portrait" | "landscape"
  onPopupBloqueado = null,
}) {
  const ventana = window.open("", "_blank", "width=980,height=720");

  if (!ventana) {
    if (typeof onPopupBloqueado === "function") {
      onPopupBloqueado();
    } else {
      window.print();
    }
    return false;
  }

  const metaHtml = meta
    .map(
      (m) => `<div><strong>${m.label}:</strong> ${m.value ?? "-"}</div>`
    )
    .join("");

  const resumenHtml =
    resumen.length > 0
      ? `<div class="rep-resumen" style="grid-template-columns: repeat(${Math.min(
          resumen.length,
          4
        )}, 1fr);">
          ${resumen
            .map(
              (r) => `
              <div class="rep-resumen-item">
                <span>${r.label}</span>
                <strong>${r.value}</strong>
              </div>`
            )
            .join("")}
        </div>`
      : "";

  ventana.document.open();
  ventana.document.write(`
    <!DOCTYPE html>
    <html lang="es">
      <head>
        <meta charset="UTF-8" />
        <title>${titulo}</title>
        <style>
          @page {
            size: A4 ${orientacion};
            margin: 12mm;
          }
          * { box-sizing: border-box; }
          body {
            font-family: "Segoe UI", Arial, sans-serif;
            color: #111827;
            margin: 0;
            padding: 0;
            background: #ffffff;
          }
          .rep-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 16px;
            padding-bottom: 10px;
            margin-bottom: 12px;
            border-bottom: 2px solid #24381f;
          }
          .rep-header h1 {
            margin: 0;
            font-size: 20px;
            font-weight: 800;
            color: #1f331b;
          }
          .rep-header p {
            margin: 2px 0;
            font-size: 13px;
            font-weight: 700;
          }
          .rep-header small {
            font-size: 11px;
            color: #4b5563;
          }
          .rep-meta {
            font-size: 11px;
            line-height: 1.45;
            text-align: right;
          }
          .rep-resumen {
            display: grid;
            gap: 8px;
            margin-bottom: 12px;
          }
          .rep-resumen-item {
            border: 1px solid #cbd5e1;
            border-radius: 6px;
            padding: 7px 10px;
            background: #f8fafc;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .rep-resumen-item span {
            display: block;
            font-size: 10px;
            text-transform: uppercase;
            color: #475569;
          }
          .rep-resumen-item strong {
            font-size: 14px;
            font-weight: 800;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 10.5px;
          }
          thead { display: table-header-group; }
          th, td {
            padding: 6px 7px;
            border: 1px solid #cbd5e1;
            text-align: left;
            vertical-align: top;
          }
          th {
            background: #e8f0e4;
            font-weight: 700;
            font-size: 10px;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          th.num, td.num {
            text-align: right;
            white-space: nowrap;
            font-variant-numeric: tabular-nums;
          }
          tbody tr { page-break-inside: avoid; }
          tbody tr:nth-child(even) td {
            background: #f9fbf8;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .rep-footer {
            margin-top: 22px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
            font-size: 10.5px;
            color: #475569;
          }
          .rep-firma {
            width: 210px;
            border-top: 1px solid #334155;
            padding-top: 4px;
            text-align: center;
          }
        </style>
      </head>
      <body>
        <header class="rep-header">
          <div>
            <h1>${subtitulo}</h1>
            <p>${titulo}</p>
            <small>${ubicacion}</small>
          </div>
          <div class="rep-meta">${metaHtml}</div>
        </header>

        ${resumenHtml}

        <main>${cuerpoHtml}</main>

        <footer class="rep-footer">
          <div>Generado por ${subtitulo}</div>
          <div class="rep-firma">${firma}</div>
        </footer>

        <script>
          window.addEventListener("load", function () {
            setTimeout(function () {
              window.focus();
              window.print();
            }, 180);
          });
          window.addEventListener("afterprint", function () {
            setTimeout(function () { window.close(); }, 120);
          });
        </script>
      </body>
    </html>
  `);
  ventana.document.close();
  return true;
}