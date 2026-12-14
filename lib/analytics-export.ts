import type { AdminOrderRow } from "@/components/admin/OrdersAdminList";
import type { AdminReservationRow } from "@/components/admin/ReservationsAdminList";

export interface AnalyticsReviewRow {
  id: string;
  author_name: string;
  rating: number;
  dish_name: string | null;
  is_approved: boolean;
  created_at: string;
}

export interface AnalyticsMessageRow {
  id: string;
  name: string;
  subject: string;
  is_read: boolean;
  created_at: string;
}

export interface DailyBucket {
  date: string; // YYYY-MM-DD
  ordersCount: number;
  revenueFcfa: number;
  reservationsCount: number;
  coversCount: number;
  reviewsCount: number;
  messagesCount: number;
}

export interface AnalyticsExportPayload {
  periodLabel: string;
  startDate: string;
  endDate: string;
  kpis: {
    totalRevenueFcfa: number;
    ordersCount: number;
    deliveredOrdersCount: number;
    cancelledOrdersCount: number;
    averageBasketFcfa: number;
    reservationsCount: number;
    totalCovers: number;
    reviewsCount: number;
    averageRating: number;
    messagesCount: number;
  };
  daily: DailyBucket[];
  orders: AdminOrderRow[];
  reservations: AdminReservationRow[];
  reviews: AnalyticsReviewRow[];
  messages: AnalyticsMessageRow[];
}

function formatIsoDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString("fr-FR", {
      dateStyle: "short",
      timeStyle: "short",
    });
  } catch {
    return iso;
  }
}

function escapeXml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildWorksheetXml(
  sheetName: string,
  rows: Record<string, string | number>[]
): string {
  const safeName = escapeXml(sheetName.slice(0, 31));
  const safeRows = rows.length > 0 ? rows : [{ Info: "Aucune donnée sur la période" }];
  const headers = Object.keys(safeRows[0]);

  const headerXml =
    "<Row>" +
    headers
      .map(
        (h) =>
          `<Cell ss:StyleID="header"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`
      )
      .join("") +
    "</Row>";

  const bodyXml = safeRows
    .map(
      (row) =>
        "<Row>" +
        headers
          .map((h) => {
            const val = row[h];
            if (typeof val === "number" && Number.isFinite(val)) {
              return `<Cell><Data ss:Type="Number">${val}</Data></Cell>`;
            }
            return `<Cell><Data ss:Type="String">${escapeXml(val)}</Data></Cell>`;
          })
          .join("") +
        "</Row>"
    )
    .join("");

  return `<Worksheet ss:Name="${safeName}"><Table>${headerXml}${bodyXml}</Table></Worksheet>`;
}

/**
 * Exporte un classeur Excel multi-onglets (SpreadsheetML XML, zéro dépendance vulnérable)
 * prêt pour Excel, LibreOffice Calc et Power BI.
 */
export function exportAnalyticsToExcel(payload: AnalyticsExportPayload) {
  const kpiRows: Record<string, string | number>[] = [
    { Indicateur: "Période analysée", Valeur: payload.periodLabel },
    { Indicateur: "Date début", Valeur: payload.startDate || "Début" },
    { Indicateur: "Date fin", Valeur: payload.endDate || "Aujourd'hui" },
    {
      Indicateur: "Chiffre d'affaires (FCFA, hors annulées)",
      Valeur: payload.kpis.totalRevenueFcfa,
    },
    { Indicateur: "Nombre total de commandes", Valeur: payload.kpis.ordersCount },
    {
      Indicateur: "Commandes livrées / servies",
      Valeur: payload.kpis.deliveredOrdersCount,
    },
    {
      Indicateur: "Commandes annulées",
      Valeur: payload.kpis.cancelledOrdersCount,
    },
    {
      Indicateur: "Panier moyen (FCFA)",
      Valeur: Math.round(payload.kpis.averageBasketFcfa),
    },
    {
      Indicateur: "Nombre de réservations",
      Valeur: payload.kpis.reservationsCount,
    },
    {
      Indicateur: "Total couverts réservés (personnes)",
      Valeur: payload.kpis.totalCovers,
    },
    { Indicateur: "Avis clients reçus", Valeur: payload.kpis.reviewsCount },
    {
      Indicateur: "Note moyenne (/5)",
      Valeur: Number(payload.kpis.averageRating.toFixed(2)),
    },
    {
      Indicateur: "Messages de contact reçus",
      Valeur: payload.kpis.messagesCount,
    },
  ];

  const dailyRows: Record<string, string | number>[] = payload.daily.map((d) => ({
    Date: d.date,
    Commandes: d.ordersCount,
    "CA (FCFA)": d.revenueFcfa,
    Réservations: d.reservationsCount,
    Couverts: d.coversCount,
    Avis: d.reviewsCount,
    Messages: d.messagesCount,
  }));

  const orderRows: Record<string, string | number>[] = payload.orders.map((o) => ({
    ID: o.id,
    "Date / Heure": formatIsoDateTime(o.created_at),
    "Date ISO": o.created_at.slice(0, 10),
    Plat: o.item_name,
    Quantité: o.quantity,
    "Prix Unitaire (FCFA)": o.unit_price_fcfa,
    "Total (FCFA)": o.total_fcfa,
    Mode: o.delivery_mode,
    Statut: o.status,
    Client: o.customer_name,
    Téléphone: o.customer_phone,
    Email: o.customer_email,
    Adresse: o.delivery_address ?? "",
    Note: o.note ?? "",
  }));

  const resRows: Record<string, string | number>[] = payload.reservations.map((r) => ({
    ID: r.id,
    "Date Réservation": formatIsoDateTime(r.reserved_at),
    "Date ISO": r.reserved_at.slice(0, 10),
    Client: r.customer_name,
    Téléphone: r.phone,
    Email: r.email ?? "",
    Personnes: r.party_size,
    Occasion: r.occasion ?? "",
    Statut: r.status,
    Note: r.note ?? "",
    "Créée le": formatIsoDateTime(r.created_at),
  }));

  const feedbackRows: Record<string, string | number>[] = [
    ...payload.reviews.map((rv) => ({
      Type: "Avis client",
      Date: formatIsoDateTime(rv.created_at),
      Auteur: rv.author_name,
      "Sujet / Plat": rv.dish_name ?? "Général",
      "Note (/5)": rv.rating,
      Statut: rv.is_approved ? "Publié" : "En attente",
    })),
    ...payload.messages.map((m) => ({
      Type: "Message contact",
      Date: formatIsoDateTime(m.created_at),
      Auteur: m.name,
      "Sujet / Plat": m.subject,
      "Note (/5)": "",
      Statut: m.is_read ? "Lu" : "Non lu",
    })),
  ];

  const workbookXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<?mso-application progid="Excel.Sheet"?>',
    '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"',
    ' xmlns:o="urn:schemas-microsoft-com:office:office"',
    ' xmlns:x="urn:schemas-microsoft-com:office:excel"',
    ' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">',
    "<Styles>",
    '<Style ss:ID="header"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#141110" ss:Pattern="Solid"/></Style>',
    "</Styles>",
    buildWorksheetXml("Synthèse KPIs", kpiRows),
    buildWorksheetXml("Journal Quotidien", dailyRows),
    buildWorksheetXml("Commandes", orderRows),
    buildWorksheetXml("Réservations", resRows),
    buildWorksheetXml("Avis & Messages", feedbackRows),
    "</Workbook>",
  ].join("");

  const safeStart = payload.startDate || "debut";
  const safeEnd = payload.endDate || new Date().toISOString().slice(0, 10);
  const blob = new Blob([workbookXml], {
    type: "application/vnd.ms-excel;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `maquis-moderne-analytics_${safeStart}_au_${safeEnd}.xls`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Exporte un CSV UTF-8 (avec BOM et séparateur ;) compatible Excel / Power BI / Python.
 */
export function exportOrdersToCsv(orders: AdminOrderRow[], filenameSuffix: string) {
  const headers = [
    "ID",
    "Date_ISO",
    "Heure",
    "Plat",
    "Quantite",
    "Prix_Unitaire_FCFA",
    "Total_FCFA",
    "Mode",
    "Statut",
    "Client",
    "Telephone",
    "Email",
    "Adresse",
    "Note",
  ];

  const escapeCell = (val: unknown) => {
    const str = String(val ?? "").replace(/"/g, '""');
    return `"${str}"`;
  };

  const lines = [
    headers.join(";"),
    ...orders.map((o) =>
      [
        o.id,
        o.created_at.slice(0, 10),
        o.created_at.slice(11, 19),
        o.item_name,
        o.quantity,
        o.unit_price_fcfa,
        o.total_fcfa,
        o.delivery_mode,
        o.status,
        o.customer_name,
        o.customer_phone,
        o.customer_email,
        o.delivery_address ?? "",
        o.note ?? "",
      ]
        .map(escapeCell)
        .join(";")
    ),
  ];

  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `maquis-moderne-commandes_${filenameSuffix}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Exporte les réservations en CSV UTF-8 (séparateur ;) prêt pour Power BI / Python (pandas).
 */
export function exportReservationsToCsv(
  reservations: AdminReservationRow[],
  filenameSuffix: string
) {
  const headers = [
    "ID",
    "Date_Reservation_ISO",
    "Heure",
    "Client",
    "Telephone",
    "Email",
    "Personnes",
    "Occasion",
    "Statut",
    "Note",
    "Creee_Le_ISO",
  ];

  const escapeCell = (val: unknown) => {
    const str = String(val ?? "").replace(/"/g, '""');
    return `"${str}"`;
  };

  const lines = [
    headers.join(";"),
    ...reservations.map((r) =>
      [
        r.id,
        r.reserved_at.slice(0, 10),
        r.reserved_at.slice(11, 16),
        r.customer_name,
        r.phone,
        r.email ?? "",
        r.party_size,
        r.occasion ?? "",
        r.status,
        r.note ?? "",
        r.created_at.slice(0, 19),
      ]
        .map(escapeCell)
        .join(";")
    ),
  ];

  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `maquis-moderne-reservations_${filenameSuffix}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
