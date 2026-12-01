/**
 * HSP4-1B.01 Screen Records — Background Check / OIG & SAM Exclusion Log
 *
 * Page 1: per-employee background check on file (fingerprint/NABS check
 * performed at hire) plus the OIG LEIE / SAM exclusion search performed
 * at hire.
 * Page 2: blank monthly OIG LEIE & SAM exclusion re-check log (Jan-Dec)
 * to be filled out and initialed by hand each month per the binder
 * (HSP4 Human Resources Management · Tab HSP4-1B.01 · Personnel Records).
 *
 * Columns (page 1): Name | Discipline | Background Check Date / Type |
 *                    Result on File | OIG at Hire | SAM at Hire | Checked By
 *
 * DATA SOURCE
 * -----------
 * Background check data isn't stored on the `employees` table yet, so
 * this reads it the same way RosterDocument.js / QualificationsDocument.js
 * do: from the HR Onboarding Checklist's section7.backgroundCheck item
 * (date, checkType, result, oigAtHire, samAtHire, checkedBy) keyed by
 * employeeId.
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
  missingTx: "#B71C1C",
};

const MARGIN_X = 32;
const DEFAULT_CHECKED_BY = "JAV";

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
  emptyRow: { padding: 10 },
  emptyText: {
    fontSize: 9,
    fontWeight: 600,
    color: C.missingTx,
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
  monthRow: { flexDirection: "row", minHeight: 20 },
  monthRowAlt: {
    flexDirection: "row",
    minHeight: 20,
    backgroundColor: "#FBFDFB",
  },
  monthCell: {
    fontSize: 7.5,
    color: C.text,
    padding: 4,
    borderRightWidth: 0.5,
    borderRightColor: C.rowBorder,
    borderBottomWidth: 0.5,
    borderBottomColor: C.rowBorder,
    justifyContent: "center",
  },
});

const fmtDate = (d) => (d ? moment(d).format("MM/DD/YYYY") : "");

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function backgroundCheckFromChecklist(checklist) {
  const item = checklist?.section7?.backgroundCheck;
  if (!item || !item.checked) return null;
  return {
    date: item.date || null,
    checkType: item.checkType || null,
    result: item.result || null,
    oigAtHire: item.oigAtHire || null,
    samAtHire: item.samAtHire || null,
    checkedBy: item.checkedBy || DEFAULT_CHECKED_BY,
  };
}

function buildRow(emp, checklist) {
  const displayName =
    emp.name || `${emp.fn || ""} ${emp.ln || ""}`.trim() || "N/A";
  const position = emp.position || "";
  const background = emp.backgroundCheck || backgroundCheckFromChecklist(checklist);

  return {
    id: emp.id,
    name: displayName,
    discipline: DISCIPLINE_BY_POSITION[position] || position || "N/A",
    background,
  };
}

function textCell(value) {
  return value
    ? { text: value, textStyle: styles.normalText }
    : { text: "MISSING", textStyle: styles.missingText };
}

const COLUMNS_WIDTHS = {
  name: "18%",
  discipline: "12%",
  checkDateType: "18%",
  result: "14%",
  oigAtHire: "14%",
  samAtHire: "14%",
  checkedBy: "10%",
};

const Row = ({ row, index }) => {
  const { background } = row;

  const checkDateTypeCell = background?.date
    ? {
        text: background.checkType
          ? `${fmtDate(background.date)} / ${background.checkType}`
          : fmtDate(background.date),
        textStyle: styles.normalText,
      }
    : { text: "MISSING", textStyle: styles.missingText };

  const resultCell = textCell(background?.result);
  const oigAtHireCell = background?.oigAtHire
    ? { text: fmtDate(background.oigAtHire), textStyle: styles.normalText }
    : { text: "MISSING", textStyle: styles.missingText };
  const samAtHireCell = background?.samAtHire
    ? { text: fmtDate(background.samAtHire), textStyle: styles.normalText }
    : { text: "MISSING", textStyle: styles.missingText };
  const checkedByCell = {
    text: background?.checkedBy || DEFAULT_CHECKED_BY,
    textStyle: styles.normalText,
  };

  return (
    <View style={index % 2 === 1 ? styles.bodyRowAlt : styles.bodyRow} wrap={false}>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.name }]}>
        <Text style={styles.normalText}>{row.name}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.discipline }]}>
        <Text style={styles.normalText}>{row.discipline}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.checkDateType }]}>
        <Text style={checkDateTypeCell.textStyle}>{checkDateTypeCell.text}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.result }]}>
        <Text style={resultCell.textStyle}>{resultCell.text}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.oigAtHire }]}>
        <Text style={oigAtHireCell.textStyle}>{oigAtHireCell.text}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.samAtHire }]}>
        <Text style={samAtHireCell.textStyle}>{samAtHireCell.text}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.checkedBy }]}>
        <Text style={checkedByCell.textStyle}>{checkedByCell.text}</Text>
      </View>
    </View>
  );
};

const HEADERS = [
  { key: "name", label: "Name" },
  { key: "discipline", label: "Discipline" },
  { key: "checkDateType", label: "Background Check Date / Type" },
  { key: "result", label: "Result on File" },
  { key: "oigAtHire", label: "OIG at Hire" },
  { key: "samAtHire", label: "SAM at Hire" },
  { key: "checkedBy", label: "Checked By" },
];

export function buildScreenRecordsModel(employeesData, checklistsData, asOf) {
  const reportDate = asOf || new Date();
  const checklistByEmployeeId = {};
  (checklistsData || []).forEach((c) => {
    if (c && c.employeeId) checklistByEmployeeId[c.employeeId] = c;
  });

  const rows = (employeesData || [])
    .filter((e) => (e.status || "").toLowerCase() === "active")
    .map((e) => buildRow(e, checklistByEmployeeId[e.id]))
    .sort((a, b) => a.name.localeCompare(b.name));

  return { asOf: reportDate, rows };
}

export const ScreenRecordsPages = ({ employeesData, checklistsData, asOf }) => {
  const { asOf: reportDate, rows } = buildScreenRecordsModel(
    employeesData,
    checklistsData,
    asOf
  );
  const year = moment(reportDate).format("YYYY");

  return (
    <>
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
            <Text style={styles.title}>Screen Records — Background Check Log</Text>
            <Text style={styles.lead}>
              Background check (NABS/fingerprint) and OIG LEIE / SAM exclusion search
              performed at hire. Print or save the verification screen and file it in
              the employee&apos;s personnel file.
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
              Check every employee, contractor, and volunteer each month. Print or
              save each search result. A match is reported to the Administrator the
              same day.
            </Text>
          </View>
        </View>

        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>HSP4-1B.01 Screen Records · Internal use</Text>
          <Text
            style={styles.footerText}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>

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
          <Text style={styles.kicker}>HUMAN RESOURCES MANAGEMENT · PERSONNEL RECORDS</Text>
          <Text style={styles.title}>Monthly OIG LEIE and SAM Check — {year}</Text>
          <Text style={styles.lead}>
            Check every employee, contractor, and volunteer each month. Print or
            save each search result. A match is reported to the Administrator the
            same day.
          </Text>

          <View style={styles.table}>
            <View style={styles.headerRow}>
              <Text style={[styles.headerCell, { width: "28%" }]}>Month</Text>
              <Text style={[styles.headerCell, { width: "24%" }]}>Date Checked</Text>
              <Text style={[styles.headerCell, { width: "24%" }]}>Matches (Y/N)</Text>
              <Text style={[styles.headerCell, { width: "24%" }]}>Initials</Text>
            </View>

            {MONTHS.map((month, index) => (
              <View
                key={month}
                style={index % 2 === 1 ? styles.monthRowAlt : styles.monthRow}
                wrap={false}
              >
                <View style={[styles.monthCell, { width: "28%" }]}>
                  <Text style={styles.normalText}>{month}</Text>
                </View>
                <View style={[styles.monthCell, { width: "24%" }]}>
                  <Text style={styles.mutedText}></Text>
                </View>
                <View style={[styles.monthCell, { width: "24%" }]}>
                  <Text style={styles.mutedText}></Text>
                </View>
                <View style={[styles.monthCell, { width: "24%" }]}>
                  <Text style={styles.mutedText}></Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>HSP4-1B.01 Screen Records · Internal use</Text>
          <Text
            style={styles.footerText}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
    </>
  );
};

const ScreenRecordsDocument = ({ employeesData, checklistsData, asOf }) => {
  const reportDate = asOf || new Date();
  return (
    <Document
      title={`HSP4-1B.01 Screen Records – ${fmtDate(reportDate)}`}
      author="Haloes Touch Hospice Inc."
    >
      <ScreenRecordsPages
        employeesData={employeesData}
        checklistsData={checklistsData}
        asOf={asOf}
      />
    </Document>
  );
};

export default ScreenRecordsDocument;
