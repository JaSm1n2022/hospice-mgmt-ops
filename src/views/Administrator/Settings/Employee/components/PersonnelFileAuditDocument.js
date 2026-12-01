/**
 * HSP4-1B.01 Personnel File Audit
 *
 * Printable mirror of the HR Onboarding Checklist grid: for each active
 * employee, shows section-completion status for Application, License/Creds,
 * HR Records, Acknowledgments, Health Screening, NABS, and Tax.
 *
 * Columns: Employee Name | Position | Application | License/Creds |
 *          HR Records | Acknowledgments | Health Screening | NABS | Tax
 *
 * DATA SOURCE
 * -----------
 * Reads the HR Onboarding Checklist record (section1...section8) keyed by
 * employeeId, and tallies completed/total items per section using the same
 * item lists as HROnboardingChecklistFunction.js's CHECKLIST_STRUCTURE
 * (Training/section5 is not part of this audit). A section cell shows a
 * check mark when 100% complete (with no expired items), or the completion
 * percentage in red when incomplete.
 */
import React from "react";
import { Document, Page, Text, View, StyleSheet, Svg, Path } from "@react-pdf/renderer";
import moment from "moment";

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
  completeTx: "#2E7D32",
};

const MARGIN_X = 24;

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
    fontSize: 7,
    fontWeight: 600,
    color: C.tableHeadTx,
    padding: 3,
  },
  bodyRow: { flexDirection: "row", minHeight: 20 },
  bodyRowAlt: {
    flexDirection: "row",
    minHeight: 20,
    backgroundColor: "#FBFDFB",
  },
  bodyCell: {
    fontSize: 7,
    color: C.text,
    padding: 3,
    borderRightWidth: 0.5,
    borderRightColor: C.rowBorder,
    borderBottomWidth: 0.5,
    borderBottomColor: C.rowBorder,
    justifyContent: "center",
  },
  normalText: { fontSize: 7, color: C.text },
  mutedText: { fontSize: 7, color: C.muted },
  missingText: { fontSize: 7, color: C.missingTx, fontWeight: 600 },
  dueSoonText: { fontSize: 7, color: C.dueSoonTx, fontWeight: 600 },
  completeText: { fontSize: 7, color: C.completeTx, fontWeight: 600 },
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
  legendText: { fontSize: 7, color: C.muted },
  checkWrap: { flexDirection: "row", alignItems: "center" },
  checkSuffixText: { fontSize: 7, fontWeight: 600, marginLeft: 2 },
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

// @react-pdf/renderer's base-14 "Helvetica" font (WinAnsiEncoding) has no
// U+2713 (check mark) glyph, so it silently fails to render as text. Drawing
// the check mark as a vector path guarantees it renders regardless of font.
const CheckIcon = ({ color, size = 7 }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24">
    <Path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill={color} />
  </Svg>
);

// Mirrors HROnboardingChecklistFunction.js's CHECKLIST_STRUCTURE item lists
// (key + hasExpiration only — mandatory flag isn't needed for the audit
// summary counts).
const SECTION_ITEMS = {
  section1: [
    { key: "applicationForm", hasExpiration: false },
    { key: "resume", hasExpiration: false },
  ],
  section2: [
    { key: "licenseVerification", hasExpiration: true },
    { key: "diploma", hasExpiration: false },
    { key: "pli", hasExpiration: true },
    { key: "ssc", hasExpiration: false },
    { key: "cprCard", hasExpiration: true },
    { key: "driversLicense", hasExpiration: true },
    { key: "autoInsurance", hasExpiration: true },
  ],
  section3: [
    { key: "jobDescription", hasExpiration: false },
    { key: "offerLetter", hasExpiration: false },
    { key: "orientation", hasExpiration: false },
    { key: "competency", hasExpiration: false },
    { key: "competencyEvaluation", hasExpiration: false },
    { key: "ninetyDayEval", hasExpiration: false },
    { key: "performanceEvaluations", hasExpiration: false },
    { key: "contract", hasExpiration: true },
  ],
  section4: [
    { key: "confidentiality", hasExpiration: false },
    { key: "eSig", hasExpiration: false },
    { key: "fieldPractices", hasExpiration: false },
    { key: "conflictOfInterest", hasExpiration: false },
    { key: "handbook", hasExpiration: false },
    { key: "handbookReceipt", hasExpiration: false },
    { key: "compliance", hasExpiration: false },
    { key: "policies", hasExpiration: false },
    { key: "ppe", hasExpiration: false },
    { key: "hipaa", hasExpiration: false },
  ],
  section6: [
    { key: "physicalExam", hasExpiration: false },
    { key: "hepatitisB", hasExpiration: false },
    { key: "tbCxr", hasExpiration: false },
    { key: "tbQuestionnaire", hasExpiration: false },
    { key: "criminalHistory", hasExpiration: false },
  ],
  section7: [{ key: "backgroundCheck", hasExpiration: false }],
  section8: [
    { key: "formI9", hasExpiration: false },
    { key: "w4W9", hasExpiration: false },
  ],
};

const SECTION_KEYS = Object.keys(SECTION_ITEMS);

const SECTION_LABELS = {
  section1: "Application",
  section2: "License/Creds",
  section3: "HR Records",
  section4: "Acknowledgments",
  section6: "Health Screening",
  section7: "NABS",
  section8: "Tax",
};

function calcSectionStatus(sectionData, items) {
  let completed = 0;
  let hasExpired = false;

  items.forEach((item) => {
    const itemData = sectionData?.[item.key];
    if (itemData && itemData.checked) {
      completed++;
      if (item.hasExpiration && itemData.expirationDate) {
        const isExpired = moment(itemData.expirationDate).isBefore(moment(), "day");
        if (isExpired) hasExpired = true;
      }
    }
  });

  return { completed, total: items.length, hasExpired };
}

function buildRow(emp, checklist) {
  const displayName =
    emp.name || `${emp.fn || ""} ${emp.ln || ""}`.trim() || "N/A";
  const position = emp.position || "N/A";

  const sections = {};
  let completedTotal = 0;
  let itemsTotal = 0;

  SECTION_KEYS.forEach((key) => {
    const status = calcSectionStatus(checklist?.[key], SECTION_ITEMS[key]);
    sections[key] = status;
    completedTotal += status.completed;
    itemsTotal += status.total;
  });

  const overallProgress =
    itemsTotal > 0 ? Math.round((completedTotal / itemsTotal) * 100) : 0;

  return {
    id: emp.id,
    name: displayName,
    position,
    sections,
    overallProgress,
  };
}

function sectionCellContent(status) {
  if (status.total === 0) {
    return { type: "text", text: "N/A", textStyle: styles.mutedText };
  }
  if (status.completed < status.total) {
    const pct = Math.round((status.completed / status.total) * 100);
    return { type: "text", text: `${pct}%`, textStyle: styles.missingText };
  }
  if (status.hasExpired) {
    return { type: "check", color: C.dueSoonTx, suffix: "*" };
  }
  return { type: "check", color: C.completeTx };
}

const COLUMNS_WIDTHS = {
  name: "20%",
  position: "12%",
  section1: "9%",
  section2: "11%",
  section3: "10%",
  section4: "13%",
  section6: "13%",
  section7: "7%",
  section8: "5%",
};

const Row = ({ row, index }) => {
  return (
    <View style={index % 2 === 1 ? styles.bodyRowAlt : styles.bodyRow} wrap={false}>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.name }]}>
        <Text style={styles.normalText}>{row.name}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.position }]}>
        <Text style={styles.normalText}>{row.position}</Text>
      </View>
      {SECTION_KEYS.map((key) => {
        const cell = sectionCellContent(row.sections[key]);
        return (
          <View key={key} style={[styles.bodyCell, { width: COLUMNS_WIDTHS[key] }]}>
            {cell.type === "check" ? (
              <View style={styles.checkWrap}>
                <CheckIcon color={cell.color} />
                {cell.suffix && (
                  <Text style={[styles.checkSuffixText, { color: cell.color }]}>
                    {cell.suffix}
                  </Text>
                )}
              </View>
            ) : (
              <Text style={cell.textStyle}>{cell.text}</Text>
            )}
          </View>
        );
      })}
    </View>
  );
};

const HEADERS = [
  { key: "name", label: "Employee Name" },
  { key: "position", label: "Position" },
  ...SECTION_KEYS.map((key) => ({ key, label: SECTION_LABELS[key] })),
];

export function buildPersonnelFileAuditModel(employeesData, checklistsData, asOf) {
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

export const PersonnelFileAuditPages = ({ employeesData, checklistsData, asOf }) => {
  const { asOf: reportDate, rows } = buildPersonnelFileAuditModel(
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
            <Text style={styles.title}>Personnel File Audit</Text>
            <Text style={styles.lead}>
              Section-by-section completion status for each active employee&apos;s HR
              Onboarding Checklist, as shown on the onboarding checklist grid.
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
              Each section shows a check mark when 100% complete, or the completion
              percentage (in red) when items are still outstanding. Investigate any
              percentage or amber (* = has an expired item) section before closing
              out the personnel file audit.
            </Text>
          </View>

          <View style={styles.legendRow}>
            <View style={styles.legendItem}>
              <CheckIcon color={C.completeTx} />
              <Text style={styles.legendText}> = 100% complete</Text>
            </View>
            <View style={styles.legendItem}>
              <Text style={[styles.legendText, { color: C.missingTx, fontWeight: 600 }]}>
                XX%
              </Text>
              <Text style={styles.legendText}> = incomplete</Text>
            </View>
            <View style={styles.legendItem}>
              <CheckIcon color={C.dueSoonTx} />
              <Text style={[styles.legendText, { fontWeight: 600 }]}> *</Text>
              <Text style={styles.legendText}> = complete, has expired item</Text>
            </View>
          </View>
        </View>

        <View style={styles.footer} fixed>
          <Text style={styles.footerText}>HSP4-1B.01 Personnel File Audit · Internal use</Text>
          <Text
            style={styles.footerText}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
  );
};

const PersonnelFileAuditDocument = ({ employeesData, checklistsData, asOf }) => {
  const reportDate = asOf || new Date();
  return (
    <Document
      title={`HSP4-1B.01 Personnel File Audit – ${fmtDate(reportDate)}`}
      author="Haloes Touch Hospice Inc."
    >
      <PersonnelFileAuditPages
        employeesData={employeesData}
        checklistsData={checklistsData}
        asOf={asOf}
      />
    </Document>
  );
};

export default PersonnelFileAuditDocument;
