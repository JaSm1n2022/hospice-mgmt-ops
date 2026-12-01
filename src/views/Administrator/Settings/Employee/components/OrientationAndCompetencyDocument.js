/**
 * HSP4-1B.01 Orientation and Competency Log
 *
 * Printable table confirming each active employee completed new-hire
 * orientation, initial/annual competency skills checks, and is current
 * on 90-day / annual performance evaluations.
 *
 * Columns: Name | Discipline | Hire Date | Orientation Done |
 *          Initial Competency | Annual Competency | 90-Day Eval |
 *          Annual Eval Due
 *
 * DATA SOURCE
 * -----------
 * This data isn't stored on the `employees` table yet (except hire
 * date), so it's read the same way RosterDocument.js / QualificationsDocument.js
 * do: from the HR Onboarding Checklist —
 *   section3.orientation.date               -> Orientation Done
 *   section3.competency.initialDate         -> Initial Competency
 *   section3.competency.lastDate            -> Annual Competency
 *   section3.ninetyDayEval.date             -> 90-Day Eval
 *   section3.performanceEvaluations.date    -> last annual evaluation,
 *                                               used to derive Annual Eval Due
 *                                               (last eval + 1 year, or hire
 *                                               date + 1 year if none on file)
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
function orientationFromChecklist(checklist) {
  const item = checklist?.section3?.orientation;
  if (!item || !item.checked || !item.date) return null;
  return item.date;
}

function initialCompetencyFromChecklist(checklist) {
  const item = checklist?.section3?.competency;
  if (!item || !item.checked || !item.initialDate) return null;
  return item.initialDate;
}

function annualCompetencyFromChecklist(checklist) {
  const item = checklist?.section3?.competency;
  if (!item || !item.checked || !item.lastDate) return null;
  return item.lastDate;
}

function ninetyDayEvalFromChecklist(checklist) {
  const item = checklist?.section3?.ninetyDayEval;
  if (!item || !item.checked || !item.date) return null;
  return item.date;
}

function lastAnnualEvalFromChecklist(checklist) {
  const item = checklist?.section3?.performanceEvaluations;
  if (!item || !item.checked || !item.date) return null;
  return item.date;
}

function buildRow(emp, checklist, asOf) {
  const displayName =
    emp.name || `${emp.fn || ""} ${emp.ln || ""}`.trim() || "N/A";
  const position = emp.position || "";
  const hireDate = emp.hireDate || emp.dateHired || null;
  const lastAnnualEval = lastAnnualEvalFromChecklist(checklist);
  const annualEvalDue = lastAnnualEval
    ? moment(lastAnnualEval).add(1, "year").toISOString()
    : hireDate
    ? moment(hireDate).add(1, "year").toISOString()
    : null;

  return {
    id: emp.id,
    name: displayName,
    discipline: DISCIPLINE_BY_POSITION[position] || position || "N/A",
    hireDate,
    orientationDone: orientationFromChecklist(checklist),
    initialCompetency: initialCompetencyFromChecklist(checklist),
    annualCompetency: annualCompetencyFromChecklist(checklist),
    ninetyDayEval: ninetyDayEvalFromChecklist(checklist),
    annualEvalDue,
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
  name: "16%",
  discipline: "10%",
  hireDate: "11%",
  orientationDone: "13%",
  initialCompetency: "13%",
  annualCompetency: "13%",
  ninetyDayEval: "12%",
  annualEvalDue: "12%",
};

const Row = ({ row, index }) => {
  const { asOf } = row;

  const hireDateCell = dateCellContent(row.hireDate, asOf);
  const orientationCell = dateCellContent(row.orientationDone, asOf);
  const initialCompetencyCell = dateCellContent(row.initialCompetency, asOf);
  const annualCompetencyCell = dateCellContent(row.annualCompetency, asOf);
  const ninetyDayEvalCell = dateCellContent(row.ninetyDayEval, asOf);
  const annualEvalDueCell = dateCellContent(row.annualEvalDue, asOf, {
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
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.hireDate }]}>
        <Text style={hireDateCell.textStyle}>{hireDateCell.text}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.orientationDone }]}>
        <Text style={orientationCell.textStyle}>{orientationCell.text}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.initialCompetency }]}>
        <Text style={initialCompetencyCell.textStyle}>{initialCompetencyCell.text}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.annualCompetency }]}>
        <Text style={annualCompetencyCell.textStyle}>{annualCompetencyCell.text}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.ninetyDayEval }]}>
        <Text style={ninetyDayEvalCell.textStyle}>{ninetyDayEvalCell.text}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.annualEvalDue }, annualEvalDueCell.containerStyle]}>
        <Text style={annualEvalDueCell.textStyle}>{annualEvalDueCell.text}</Text>
      </View>
    </View>
  );
};

const HEADERS = [
  { key: "name", label: "Name" },
  { key: "discipline", label: "Discipline" },
  { key: "hireDate", label: "Hire Date" },
  { key: "orientationDone", label: "Orientation Done" },
  { key: "initialCompetency", label: "Initial Competency" },
  { key: "annualCompetency", label: "Annual Competency" },
  { key: "ninetyDayEval", label: "90-Day Eval" },
  { key: "annualEvalDue", label: "Annual Eval Due" },
];

export function buildOrientationAndCompetencyModel(employeesData, checklistsData, asOf) {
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

export const OrientationAndCompetencyPages = ({ employeesData, checklistsData, asOf }) => {
  const { asOf: reportDate, rows } = buildOrientationAndCompetencyModel(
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
            <Text style={styles.title}>Orientation and Competency Log</Text>
            <Text style={styles.lead}>
              New-hire orientation, initial/annual competency skills checks, and
              90-day / annual performance evaluation status for active employees.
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
              Annual Eval Due is calculated from the last performance evaluation on
              file (or hire date, if none on file) plus one year.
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
              <Text style={styles.legendText}>Past due</Text>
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
          <Text style={styles.footerText}>HSP4-1B.01 Orientation and Competency · Internal use</Text>
          <Text
            style={styles.footerText}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
  );
};

const OrientationAndCompetencyDocument = ({ employeesData, checklistsData, asOf }) => {
  const reportDate = asOf || new Date();
  return (
    <Document
      title={`HSP4-1B.01 Orientation and Competency – ${fmtDate(reportDate)}`}
      author="Haloes Touch Hospice Inc."
    >
      <OrientationAndCompetencyPages
        employeesData={employeesData}
        checklistsData={checklistsData}
        asOf={asOf}
      />
    </Document>
  );
};

export default OrientationAndCompetencyDocument;
