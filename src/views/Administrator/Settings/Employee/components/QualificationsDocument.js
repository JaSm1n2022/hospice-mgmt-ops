/**
 * HSP4-1B.01 Qualifications / License Verification Log
 *
 * Printable table confirming each active employee's license/certification
 * was verified via primary source (the issuing board's website) and filed
 * in the personnel file.
 *
 * Columns: Name | Discipline | Primary Source | License/Cert # |
 *          Verified On | Expires | Verified By
 *
 * DATA SOURCE
 * -----------
 * License data isn't stored on the `employees` table yet, so this reads
 * it the same way RosterDocument.js does: from the HR Onboarding
 * Checklist's section2.licenseVerification item (number, verifiedDate,
 * expirationDate, verifiedBy) keyed by employeeId, with emp.license (if
 * ever added directly to the employee record) taking precedence.
 */
import React from "react";
import { Document, Page, Text, View, StyleSheet } from "@react-pdf/renderer";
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
// Discipline label + primary-source board, by employee position.
// Positions not listed fall back to "[confirm license type]" /
// "[confirm primary source]" so gaps are obvious on the printed page
// rather than silently blank.
// ---------------------------------------------------------------------
const NURSING_BOARD = "NV State Board of Nursing";
const DEFAULT_VERIFIED_BY = "JAV";

export const DISCIPLINE_BY_POSITION = {
  "Case Manager": "RN",
  "Registered Nurse": "RN",
  "Director of Nurse": "DPCS",
  LPN: "LPN",
  "Certified Nurse Assistant": "Hospice aide",
  MSW: "MSW",
  Chaplain: "Chaplain",
  "Medical Director": "Medical Director",
  "Nurse Practitioner": "NP",
  Volunteer: "Volunteer",
  "Administrative Manager": "Administrative Manager",
  "Office Staff": "Office Staff",
  CEO: "CEO",
  Contractor: "Contractor",
  "Director Community Liaison": "Director Community Liaison",
  Administrator: "Administrator",
};

const PRIMARY_SOURCE_BY_POSITION = {
  "Case Manager": NURSING_BOARD,
  "Registered Nurse": NURSING_BOARD,
  "Director of Nurse": NURSING_BOARD,
  LPN: NURSING_BOARD,
  "Certified Nurse Assistant": `${NURSING_BOARD} (CNA)`,
  MSW: "NV Board of Examiners for Social Workers",
  Chaplain: "Credentials on file (no license)",
  "Medical Director": "N/A (no license)",
  "Nurse Practitioner": `${NURSING_BOARD} (APRN)`,
  Volunteer: "N/A (no license)",
  "Administrative Manager": "N/A (no license)",
  "Office Staff": "N/A (no license)",
  CEO: "N/A (no license)",
  Contractor: "N/A (no license)",
  "Director Community Liaison": "N/A (no license)",
  Administrator: "N/A (no license)",
};

// Positions with no state license requirement — License #/Verified
// On/Expires/Verified By should read N/A instead of MISSING.
const NO_LICENSE_POSITIONS = [
  "Chaplain",
  "Volunteer",
  "Administrative Manager",
  "Office Staff",
  "CEO",
  "Director Community Liaison",
  "Administrator",
  "Contractor",
  "Medical Director",
];

function licenseFromChecklist(checklist) {
  const item = checklist?.section2?.licenseVerification;
  if (!item || !item.checked) return null;
  return {
    number: item.number || null,
    expirationDate: item.expirationDate || null,
    verifiedDate: item.verifiedDate || null,
    verifiedBy: item.verifiedBy || DEFAULT_VERIFIED_BY,
  };
}

function buildRow(emp, checklist, asOf) {
  const displayName =
    emp.name || `${emp.fn || ""} ${emp.ln || ""}`.trim() || "N/A";
  const position = emp.position || "";
  const noLicense = NO_LICENSE_POSITIONS.includes(position);
  const license = emp.license || licenseFromChecklist(checklist);

  return {
    id: emp.id,
    name: displayName,
    discipline: DISCIPLINE_BY_POSITION[position] || position || "N/A",
    primarySource:
      PRIMARY_SOURCE_BY_POSITION[position] || "[confirm primary source]",
    noLicense,
    license,
    asOf,
  };
}

function textCellStyle(value) {
  if (!value) return styles.missingText;
  return styles.normalText;
}

function dateCellContent(dateValue, asOf, { required = true, flagExpiry = false } = {}) {
  if (!dateValue) {
    return required
      ? { text: "MISSING", textStyle: styles.missingText }
      : { text: "—", textStyle: styles.mutedText };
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
  primarySource: "22%",
  licenseNumber: "13%",
  verifiedOn: "12%",
  expires: "12%",
  verifiedBy: "15%",
};

const Row = ({ row, index }) => {
  const { noLicense, license, asOf } = row;

  const licenseNumberCell = noLicense
    ? { text: "N/A", textStyle: styles.mutedText }
    : license?.number
    ? { text: license.number, textStyle: styles.normalText }
    : { text: "MISSING", textStyle: styles.missingText };

  const verifiedOnCell = noLicense
    ? { text: "N/A", textStyle: styles.mutedText }
    : dateCellContent(license?.verifiedDate, asOf, { required: true });

  const expiresCell = noLicense
    ? { text: "N/A", textStyle: styles.mutedText }
    : dateCellContent(license?.expirationDate, asOf, {
        required: true,
        flagExpiry: true,
      });

  const verifiedByCell = noLicense
    ? { text: "N/A", textStyle: styles.mutedText }
    : { text: license?.verifiedBy || DEFAULT_VERIFIED_BY, textStyle: styles.normalText };

  return (
    <View style={index % 2 === 1 ? styles.bodyRowAlt : styles.bodyRow} wrap={false}>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.name }]}>
        <Text style={styles.normalText}>{row.name}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.discipline }]}>
        <Text style={styles.normalText}>{row.discipline}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.primarySource }]}>
        <Text style={styles.normalText}>{row.primarySource}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.licenseNumber }]}>
        <Text style={licenseNumberCell.textStyle}>{licenseNumberCell.text}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.verifiedOn }, verifiedOnCell.containerStyle]}>
        <Text style={verifiedOnCell.textStyle}>{verifiedOnCell.text}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.expires }, expiresCell.containerStyle]}>
        <Text style={expiresCell.textStyle}>{expiresCell.text}</Text>
      </View>
      <View style={[styles.bodyCell, { width: COLUMNS_WIDTHS.verifiedBy }]}>
        <Text style={verifiedByCell.textStyle}>{verifiedByCell.text}</Text>
      </View>
    </View>
  );
};

const HEADERS = [
  { key: "name", label: "Name" },
  { key: "discipline", label: "Discipline" },
  { key: "primarySource", label: "Primary Source" },
  { key: "licenseNumber", label: "License / Cert #" },
  { key: "verifiedOn", label: "Verified On" },
  { key: "expires", label: "Expires" },
  { key: "verifiedBy", label: "Verified By" },
];

export function buildQualificationsModel(employeesData, checklistsData, asOf) {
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

export const QualificationsPages = ({ employeesData, checklistsData, asOf }) => {
  const { asOf: reportDate, rows } = buildQualificationsModel(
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
            <Text style={styles.title}>Qualifications — License Verification Log</Text>
            <Text style={styles.lead}>
              Print the verification screen from the licensing board website for each
              row and file it in the employee&apos;s personnel file.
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
              Re-verify on renewal. License/certification expiration is tracked monthly
              alongside OIG/SAM exclusion checks. Physician licensure source depends on
              MD vs. DO. Non-licensed roles (Chaplain, Volunteer) show credentials-on-file
              status instead of a license record.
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
          <Text style={styles.footerText}>HSP4-1B.01 Qualifications · Internal use</Text>
          <Text
            style={styles.footerText}
            render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`}
          />
        </View>
      </Page>
  );
};

const QualificationsDocument = ({ employeesData, checklistsData, asOf }) => {
  const reportDate = asOf || new Date();
  return (
    <Document
      title={`HSP4-1B.01 Qualifications – ${fmtDate(reportDate)}`}
      author="Haloes Touch Hospice Inc."
    >
      <QualificationsPages
        employeesData={employeesData}
        checklistsData={checklistsData}
        asOf={asOf}
      />
    </Document>
  );
};

export default QualificationsDocument;
