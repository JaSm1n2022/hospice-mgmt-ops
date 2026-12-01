/**
 * HSP4-1B.01 Health and Safety Records Log
 *
 * Printable table confirming each active employee's health/safety
 * credentials are current: TB screening, physical exam, CPR card,
 * driver's license, and auto insurance.
 *
 * Columns: Name | Discipline | TB (date) | Physical | CPR Expires |
 *          Driver's Lic. Exp | Auto Ins Exp
 *
 * DATA SOURCE
 * -----------
 * This data isn't stored on the `employees` table yet, so it's read the
 * same way RosterDocument.js / QualificationsDocument.js do: from the HR
 * Onboarding Checklist —
 *   section6.tbCxr.date / section6.tbQuestionnaire.date  -> TB
 *   section6.physicalExam.date                           -> Physical
 *   section2.cprCard.expirationDate                      -> CPR Expires
 *   section2.driversLicense.expirationDate               -> Driver's Lic. Exp
 *   section2.autoInsurance.expirationDate                -> Auto Ins Exp
 * keyed by employeeId, with explicit employee fields (if ever added
 * directly to the employee record) taking precedence.
 */
import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
import moment from "moment";
import { DISCIPLINE_BY_POSITION } from "./QualificationsDocument";

const C = {
  headerBg: "#E3F1E3",
  headerBorder: "#9FD09F",
  brandDark: "#1B5E20",
  brandMid: "#2E7D32",
  kicker: "#4C8C4F",
  text: "#1F2A24",
  muted: "#6A7A6D",
  tableHeadBg: "#F1F8F1",
  tableHeadTx: "#2E5A31",
  tableBorder: "#CFE3CF",
  rowBorder: "#E4EFE4",
  noteBg: "#F1F8F1",
  noteBar: "#66BB6A",
  pillBorder: "#9FBFA0",
  expiredTx: "#B71C1C",
  expiredBg: "#FDECEA",
  dueSoonTx: "#8A5300",
  dueSoonBg: "#FFF4E0",
  missingTx: "#B71C1C",
};

const MARGIN_X = 32;
const DUE_SOON_DAYS = 60;

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    paddingBottom: 36,
    backgroundColor: "#FFFFFF",
  },
  headerBar: {
    height: 44,
    width: "100%",
    backgroundColor: C.headerBg,
    borderBottomWidth: 1.5,
    borderBottomColor: C.headerBorder,
    paddingHorizontal: MARGIN_X,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brandRow: { flexDirection: "row", alignItems: "center" },
  brandDark: { fontSize: 14, fontWeight: 700, color: C.brandDark },
  brandMid: { fontSize: 14, fontWeight: 400, color: C.brandMid },
  pill: {
    borderWidth: 1,
    borderColor: C.pillBorder,
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
    paddingVertical: 3,
    paddingHorizontal: 10,
  },
  pillText: { fontSize: 7.5, color: C.text },
  content: { paddingHorizontal: MARGIN_X, paddingTop: 10 },
  kicker: {
    fontSize: 7.5,
    fontWeight: 500,
    color: C.kicker,
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  title: {
    fontSize: 22,
    fontWeight: 700,
    color: C.brandDark,
    marginTop: 2,
    marginBottom: 4,
  },
  lead: { fontSize: 9.5, color: C.text, marginBottom: 4 },
  asOfLine: { fontSize: 8.5, color: C.text, marginBottom: 8 },
  table: {
    width: "100%",
    borderWidth: 1,
    borderColor: C.tableBorder,
  },
  headerRow: { flexDirection: "row", backgroundColor: C.tableHeadBg },
  headerCell: {
    fontSize: 7.5,
    fontWeight: 600,
    color: C.tableHeadTx,
    padding: 4,
  },
  bodyRow: { flexDirection: "row", minHeight: 22 },
  bodyRowAlt: {
    flexDirection: "row",
    minHeight: 22,
    backgroundColor: "#FBFDFB",
  },
  bodyCell: {
    fontSize: 7.5,
    color: C.text,
    padding: 4,
    borderRightWidth: 0.5,
    borderRightColor: C.rowBorder,
    borderBottomWidth: 0.5,
    borderBottomColor: C.rowBorder,
    justifyContent: "center",
  },
  normalText: { fontSize: 7.5, color: C.text },
  mutedText: { fontSize: 7.5, color: C.muted },
  missingText: { fontSize: 7.5, color: C.missingTx, fontWeight: 600 },
  dueSoonCell: { backgroundColor: C.dueSoonBg },
  dueSoonText: { fontSize: 7.5, color: C.dueSoonTx, fontWeight: 600 },
  expiredCell: { backgroundColor: C.expiredBg },
  expiredText: { fontSize: 7.5, color: C.expiredTx, fontWeight: 600 },
  emptyRow: { padding: 10 },
  emptyText: {
    fontSize: 9,
    fontWeight: 600,
    color: C.expiredTx,
    textAlign: "center",
    width: "100%",
  },
  footnote: {
    backgroundColor: C.noteBg,
    borderLeftWidth: 3,
    borderLeftColor: C.noteBar,
    paddingVertical: 6,
    paddingHorizontal: 10,
    marginTop: 8,
  },
  footnoteText: { fontSize: 8, color: C.text },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    flexWrap: "wrap",
  },
  legendItem: { flexDirection: "row", alignItems: "center", marginRight: 14 },
  legendSwatch: { width: 7, height: 7, marginRight: 4 },
  legendText: { fontSize: 7, color: C.muted },
  footer: {
    position: "absolute",
    bottom: 12,
    left: MARGIN_X,
    right: MARGIN_X,
    borderTopWidth: 0.5,
    borderTopColor: C.tableBorder,
    paddingTop: 6,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  footerText: { fontSize: 7, color: C.muted },
});

const fmtDate = (d) => (d ? moment(d).format("MM/DD/YYYY") : "");

function flag(dateValue, asOf) {
  if (!dateValue) return "missing";
  const d = moment(dateValue).startOf("day").diff(moment(asOf).startOf("day"), "days");
  if (d < 0) return "expired";
  if (d <= DUE_SOON_DAYS) return "dueSoon";
  return "ok";
}

// ---------------------------------------------------------------------
// HR Onboarding Checklist fallback (see DATA SOURCE note above).
// ---------------------------------------------------------------------
function tbFromChecklist(checklist) {
  const tbCxr = checklist?.section6?.tbCxr;
  if (tbCxr && tbCxr.checked && tbCxr.date) return tbCxr.date;
  const tbQuestionnaire = checklist?.section6?.tbQuestionnaire;
  if (tbQuestionnaire && tbQuestionnaire.checked && tbQuestionnaire.date) {
    return tbQuestionnaire.date;
  }
  return null;
}

function physicalFromChecklist(checklist) {
  const item = checklist?.section6?.physicalExam;
  if (!item || !item.checked || !item.date) return null;
  return item.date;
}

function cprExpirationFromChecklist(checklist) {
  const item = checklist?.section2?.cprCard;
  if (!item || !item.checked) return null;
  return item.expirationDate || null;
}

function driversLicenseExpirationFromChecklist(checklist) {
  const item = checklist?.section2?.driversLicense;
  if (!item || !item.checked) return null;
  return item.expirationDate || null;
}

function autoInsuranceExpirationFromChecklist(checklist) {
  const item = checklist?.section2?.autoInsurance;
  if (!item || !item.checked) return null;
  return item.expirationDate || null;
}

function buildRow(emp, checklist, asOf) {
  const displayName =
    emp.name || `${emp.fn || ""} ${emp.ln || ""}`.trim() || "N/A";
  const position = emp.position || "";

  return {
    id: emp.id,
    name: displayName,
    discipline: DISCIPLINE_BY_POSITION[position] || position || "N/A",
    tbDate: emp.tbDate || tbFromChecklist(checklist),
    physicalDate: emp.physicalDate || physicalFromChecklist(checklist),
    cprExpiration:
      emp.cpr?.expirationDate || cprExpirationFromChecklist(checklist),
    driversLicenseExpiration:
      emp.driversLicense?.expirationDate ||
      driversLicenseExpirationFromChecklist(checklist),
    autoInsuranceExpiration:
      emp.autoInsurance?.expirationDate ||
      autoInsuranceExpirationFromChecklist(checklist),
    asOf,
  };
}

function dateCellContent(dateValue, asOf, { flagExpiry = false } = {}) {
  if (!dateValue) {
    return { text: "MISSING", textStyle: styles.missingText };
  }
  const formatted = fmtDate(dateValue);
  if (flagExpiry) {
    const status = flag(dateValue, asOf);
    if (status === "expired") {
      return { text: formatted, containerStyle: styles.expiredCell, textStyle: styles.expiredText };
    }
    if (status === "dueSoon") {
      return { text: formatted, containerStyle: styles.dueSoonCell, textStyle: styles.dueSoonText };
    }
  }
  return { text: formatted, textStyle: styles.normalText };
}

const COLUMNS_WIDTHS = {
  name: "18%",
  discipline: "11%",
  tb: "13%",
  physical: "13%",
  cprExpires: "15%",
  driversLicExp: "15%",
  autoInsExp: "15%",
};

const Row = ({ row, index }) => {
  const { asOf } = row;

  const tbCell = dateCellContent(row.tbDate, asOf);
  const physicalCell = dateCellContent(row.physicalDate, asOf);
  const cprCell = dateCellContent(row.cprExpiration, asOf, { flagExpiry: true });
  const driversLicCell = dateCellContent(row.driversLicenseExpiration, asOf, {
    flagExpiry: true,
  });
  const autoInsCell = dateCellContent(row.autoInsuranceExpiration, asOf, {
    flagExpiry: true,
  });

  return (
    <View style={index % 2 === 1 ? styles.bodyRowAlt : styles.bodyRow} wrap={false}>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.name }]}>
        <Text style={styles.normalText}>{row.name}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.discipline }]}>
        <Text style={styles.normalText}>{row.discipline}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.tb }]}>
        <Text style={tbCell.textStyle}>{tbCell.text}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.physical }]}>
        <Text style={physicalCell.textStyle}>{physicalCell.text}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.cprExpires }, cprCell.containerStyle]}>
        <Text style={cprCell.textStyle}>{cprCell.text}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.driversLicExp }, driversLicCell.containerStyle]}>
        <Text style={driversLicCell.textStyle}>{driversLicCell.text}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.autoInsExp }, autoInsCell.containerStyle]}>
        <Text style={autoInsCell.textStyle}>{autoInsCell.text}</Text>
      </View>
    </View>
  );
};

const HEADERS = [
  { key: "name", label: "Name" },
  { key: "discipline", label: "Discipline" },
  { key: "tb", label: "TB (date)" },
  { key: "physical", label: "Physical" },
  { key: "cprExpires", label: "CPR Expires" },
  { key: "driversLicExp", label: "Driver's Lic. Exp" },
  { key: "autoInsExp", label: "Auto Ins Exp" },
];

export function buildHealthAndSafetyRecordsModel(employeesData, checklistsData, asOf) {
  const reportDate = asOf || new Date();
  const checklistByEmployeeId = {};
  (checklistsData || []).forEach((c) => {
    if (c && c.employeeId) checklistByEmployeeId[c.employeeId] = c;
  });

  const rows = (employeesData || [])
    .filter((e) => (e.status || "").toLowerCase() === "active")
    .map((e) => buildRow(e, checklistByEmployeeId[e.id], reportDate))
    .sort((a, b) => a.name.localeCompare(b.name));

  return { asOf: reportDate, rows };
}

export const HealthAndSafetyRecordsPages = ({ employeesData, checklistsData, asOf }) => {
  const { asOf: reportDate, rows } = buildHealthAndSafetyRecordsModel(
    employeesData,
    checklistsData,
    asOf
  );

  return (
    <Page size="LETTER" orientation="landscape" style={styles.page} wrap>
        <View style={styles.headerBar} fixed>
          <View style={styles.brandRow}>
            <Text style={styles.brandDark}>Haloes Touch</Text>
            <Text style={styles.brandMid}> Hospice Inc.</Text>
          </View>
          <View style={styles.pill}>
            <Text style={styles.pillText}>ACHC · HSP4-1B.01</Text>
          </View>
        </View>

        <View style={styles.content}>
          <View fixed>
            <Text style={styles.kicker}>HUMAN RESOURCES MANAGEMENT · PERSONNEL RECORDS</Text>
            <Text style={styles.title}>Health and Safety Records</Text>
            <Text style={styles.lead}>
              TB screening, physical exam, CPR card, driver&apos;s license, and auto
              insurance status for active employees. File supporting documents in
              each employee&apos;s personnel file.
            </Text>
            <Text style={styles.asOfLine}>
              As of: {fmtDate(reportDate)}   Prepared by: ______________   Reviewed by (Admin): ______________
            </Text>
          </View>

          <View style={styles.table}>
            <View style={styles.headerRow} fixed>
              {HEADERS.map((h) => (
                <Text key={h.key} style={[styles.headerCell, { width: COLUMNS_WIDTHS[h.key] }]}>
                  {h.label}
                </Text>
              ))}
            </View>

            {rows.map((row, index) => (
              <Row key={row.id || index} row={row} index={index} />
            ))}

            {rows.length === 0 && (
              <View style={styles.emptyRow}>
                <Text style={styles.emptyText}>
                  No active employees as of {fmtDate(reportDate)}.
                </Text>
              </View>
            )}
          </View>

          <View style={styles.footnote}>
            <Text style={styles.footnoteText}>
              Re-verify CPR, driver&apos;s license, and auto insurance on renewal.
              TB and physical exam dates reflect the most recent screening on file.
            </Text>
          </View>

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendSwatch,
                  { backgroundColor: C.expiredBg, borderWidth: 1, borderColor: C.expiredTx },
                ]}
              />
              <Text style={styles.legendText}>Expired</Text>
            </View>
            <View style={styles.legendItem}>
              <View
                style={[
                  styles.legendSwatch,
                  { backgroundColor: C.dueSoonBg, borderWidth: 1, borderColor: C.dueSoonTx },
                ]}
              />
              <Text style={styles.legendText}>Due within {DUE_SOON_DAYS} days</Text>
            </View>
            <View style={styles.legendItem}>
              <Text style={styles.legendText}>MISSING = required, blank</Text>
            </View>
          </View>
        </View>

        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>HSP4-1B.01 Health and Safety Records · Internal use</Text>
          <Text
            style={styles.footerText}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
  );
};

const HealthAndSafetyRecordsDocument = ({ employeesData, checklistsData, asOf }) => {
  const reportDate = asOf || new Date();
  return (
    <Document
      title={`HSP4-1B.01 Health and Safety Records – ${fmtDate(reportDate)}`}
      author="Haloes Touch Hospice Inc."
    >
      <HealthAndSafetyRecordsPages
        employeesData={employeesData}
        checklistsData={checklistsData}
        asOf={asOf}
      />
    </Document>
  );
};

export default HealthAndSafetyRecordsDocument;
