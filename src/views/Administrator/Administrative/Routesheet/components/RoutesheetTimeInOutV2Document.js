import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
  Svg,
  Line,
  Circle,
  Path,
} from "@react-pdf/renderer";
import moment from "moment";

// Using built-in fonts to avoid browser compatibility issues
// Helvetica (sans-serif) and Times-Roman (serif) are used throughout

// Color palette
const C = {
  ink: "#242A27",
  muted: "#6F6C64",
  faint: "#9C988E",
  terra: "#C15E38",
  terraSoft: "#F4E7DF",
  gold: "#B58A34",
  brandGreen: "#20443B",
  sage: "#2E7D6E",
  line: "#E4DED2",
  lineSoft: "#EFEADF",
  head: "#F5F0E7",
  tint: "#FBF8F2",
  white: "#FFFFFF",
};

// Column widths (ungrouped: Discipline, Position, Srvc, Date, Time In, Time Out, Day, Signature, Comments)
const W = {
  discipline: "14%",
  position: "10%",
  code: "10%",
  date: "9%",
  day: "5%",
  tin: "7%",
  tout: "7%",
  sig: "13%",
  cmt: "25%",
};

// Positions whose full label is too long for the Position column -
// show the short abbreviation instead.
const POSITION_ABBREV = {
  "Certified Nurse Assistant": "CNA",
  "Case Manager": "RN",
  "Registered Nurse": "RN",
};

const positionDisplay = (position) => POSITION_ABBREV[position] || position || "";

// Collapse a space-delimited name down to just the first and last parts,
// e.g. "Annaliza Sales Budde" -> "Annaliza Budde" (drops middle name(s)).
const shortName = (name) => {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length <= 2) return parts.join(" ");
  return `${parts[0]} ${parts[parts.length - 1]}`;
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 36,
    paddingRight: 40,
    paddingBottom: 30,
    paddingLeft: 40,
    fontFamily: "Helvetica",
    fontSize: 8,
    color: C.ink,
    backgroundColor: C.white,
  },

  // header image
  headerImage: {
    width: "100%",
    height: 80,
    objectFit: "contain",
    marginBottom: 15,
  },

  // masthead
  head: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  brand: { flexDirection: "row", alignItems: "center" },
  wm: { marginLeft: 8 },
  wmName: {
    fontFamily: "Times-Roman",
    fontSize: 14,
    color: C.brandGreen,
  },
  wmTag: {
    fontFamily: "Helvetica",
    fontSize: 5,
    letterSpacing: 2.4,
    color: C.faint,
    marginTop: 2,
  },
  contact: { textAlign: "right", fontSize: 5.6, color: C.muted, lineHeight: 1.5 },
  contactOrg: {
    fontFamily: "Helvetica",
    fontSize: 6.2,
    color: "#33372F",
  },
  rule: { height: 1, backgroundColor: C.line, marginTop: 9 },

  // title
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginTop: 12,
  },
  eyebrow: {
    fontFamily: "Helvetica",
    fontSize: 6,
    letterSpacing: 2.4,
    color: C.terra,
    textTransform: "uppercase",
  },
  title: {
    fontFamily: "Times-Roman",
    fontSize: 24,
    color: C.brandGreen,
    marginTop: 4,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: "Times-Roman",
    fontStyle: "italic",
    fontSize: 9.5,
    color: C.terra,
    marginTop: 3,
  },
  periodLbl: {
    fontSize: 5.4,
    letterSpacing: 1.8,
    color: C.faint,
    textTransform: "uppercase",
    textAlign: "right",
  },
  periodVal: {
    fontFamily: "Times-Roman",
    fontSize: 11,
    color: C.ink,
    marginTop: 2,
    textAlign: "right",
  },

  // staff card
  staff: {
    marginTop: 12,
    flexDirection: "row",
    border: `1 solid ${C.line}`,
    borderRadius: 8,
    minHeight: 44,
  },
  mono: {
    width: 78,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: C.terraSoft,
    borderRight: `1 solid ${C.line}`,
    borderTopLeftRadius: 8,
    borderBottomLeftRadius: 8,
  },
  monoTxt: { fontFamily: "Times-Roman", fontSize: 18, color: C.terra },
  sf: { flex: 1, paddingVertical: 9, paddingHorizontal: 14, justifyContent: "center" },
  sfDiv: { borderLeft: `1 solid ${C.lineSoft}` },
  k: {
    fontSize: 5.6,
    letterSpacing: 1.8,
    color: C.faint,
    textTransform: "uppercase",
  },
  v: { fontFamily: "Times-Roman", fontSize: 11.5, color: C.ink, marginTop: 3 },

  // section header
  sec: { flexDirection: "row", alignItems: "center", marginTop: 14, marginBottom: 7 },
  secNo: { fontFamily: "Times-Roman", fontSize: 9, color: C.terra, marginRight: 6 },
  secH: {
    fontFamily: "Helvetica",
    fontSize: 7.5,
    letterSpacing: 1.6,
    textTransform: "uppercase",
    color: "#33372F",
    marginRight: 6,
  },
  secFill: { flex: 1, height: 1, backgroundColor: C.line },

  // table
  tHead: {
    flexDirection: "row",
    backgroundColor: C.head,
    borderTop: `1 solid ${C.line}`,
    borderBottom: `1 solid ${C.line}`,
    borderLeft: `1 solid ${C.line}`,
    borderRight: `1 solid ${C.line}`,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  th: {
    paddingVertical: 6,
    paddingHorizontal: 6,
    fontFamily: "Helvetica",
    fontSize: 5.6,
    letterSpacing: 0.8,
    textTransform: "uppercase",
    color: "#4A4E45",
  },
  tRow: { flexDirection: "row" },
  tRowFilled: { backgroundColor: C.tint },
  td: {
    minHeight: 18,
    paddingVertical: 4,
    paddingHorizontal: 6,
    fontSize: 6.6,
    justifyContent: "center",
    borderBottom: `1 solid ${C.lineSoft}`,
    borderLeft: `1 solid ${C.lineSoft}`,
  },
  tdFirst: { borderLeft: `1 solid ${C.line}` },
  tdLast: { borderRight: `1 solid ${C.line}` },
  ctr: { textAlign: "center" },
  right: { textAlign: "right" },
  sig: { fontFamily: "Times-Roman", fontStyle: "italic", fontSize: 8, color: C.brandGreen },
  cmt: { color: C.muted },
  signatureImage: {
    height: 16,
    objectFit: "contain",
  },

  // total
  total: { flexDirection: "row", justifyContent: "flex-end", marginTop: 9 },
  totalBox: {
    flexDirection: "row",
    alignItems: "center",
    border: `1 solid ${C.line}`,
    borderRadius: 6,
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: C.tint,
  },
  totalLbl: {
    fontSize: 6,
    letterSpacing: 2,
    color: C.faint,
    textTransform: "uppercase",
    marginRight: 14,
  },
  totalAmt: { fontFamily: "Times-Roman", fontSize: 16, color: C.brandGreen },

  // footer
  foot: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    paddingTop: 8,
    borderTop: `1 solid ${C.line}`,
  },
  footC: { fontSize: 5.4, color: C.faint },
  footB: { fontFamily: "Helvetica", color: C.muted },
  footP: { fontFamily: "Times-Roman", fontSize: 6, color: C.faint, letterSpacing: 1 },
});

// Logo component
const Logo = () => (
  <Svg width={38} height={38} viewBox="0 0 100 100">
    <Line
      x1={50}
      y1={22}
      x2={50}
      y2={8}
      stroke={C.terra}
      strokeWidth={6}
      strokeLinecap="round"
    />
    <Line
      x1={71}
      y1={31}
      x2={81}
      y2={21}
      stroke={C.gold}
      strokeWidth={6}
      strokeLinecap="round"
    />
    <Line
      x1={80}
      y1={52}
      x2={94}
      y2={52}
      stroke={C.sage}
      strokeWidth={6}
      strokeLinecap="round"
    />
    <Line
      x1={29}
      y1={31}
      x2={19}
      y2={21}
      stroke={C.brandGreen}
      strokeWidth={6}
      strokeLinecap="round"
    />
    <Line
      x1={20}
      y1={52}
      x2={6}
      y2={52}
      stroke={C.terra}
      strokeWidth={6}
      strokeLinecap="round"
    />
    <Circle cx={50} cy={49} r={7} fill={C.brandGreen} />
    <Path d="M35 78 C35 58 43 52 50 52 C57 52 65 58 65 78 Z" fill={C.sage} />
  </Svg>
);

const initials = (name) =>
  (name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

// RoutesheetTimeInOutV2Document - NOT grouped by employee/discipline.
// All selected visit rows are listed together under a single Patient header,
// sorted by visit date, so every discipline (RN, CNA, MSW, etc.) that
// visited the patient shows up in one chronological list.
const RoutesheetTimeInOutV2Document = ({ rows, logoBase64, clientName, dateFrom, dateTo }) => {
  const allRows = Array.isArray(rows) ? rows : [];

  // Reporting period is based on the filtered date range, not the row data
  const filterFrom = dateFrom ? moment(dateFrom) : null;
  const filterTo = dateTo ? moment(dateTo) : null;

  const period =
    filterFrom && filterFrom.isValid() && filterTo && filterTo.isValid()
      ? `${filterFrom.format("MMM D, YYYY")} - ${filterTo.format("MMM D, YYYY")}`
      : "";

  // Ensure minimum 15 rows for consistent layout
  const minRows = 15;
  const displayRows = [...allRows];
  while (displayRows.length < minRows) {
    displayRows.push({
      patientCd: "",
      service: "",
      requestor: "",
      requestorTitle: "",
      timeIn: "",
      timeOut: "",
      signature_based: null,
    });
  }

  return (
    <Document>
      <Page size="LETTER" style={styles.page}>
        {/* Header - use custom image if provided, otherwise use built-in masthead */}
        {logoBase64 ? (
          <Image src={logoBase64} style={styles.headerImage} />
        ) : (
          <>
            <View style={styles.head}>
              <View style={styles.brand}>
                <Logo />
                <View style={styles.wm}>
                  <Text style={styles.wmName}>
                    HALOES <Text style={{ color: C.terra }}>TOUCH</Text>
                  </Text>
                  <Text style={styles.wmTag}>HOSPICE INC.</Text>
                </View>
              </View>
              <View style={styles.contact}>
                <Text style={styles.contactOrg}>Haloes Touch Hospice Inc.</Text>
                <Text>11500 S Eastern Ave, Ste. 150 #1509 · Henderson, NV 89052</Text>
                <Text>Ph 702 625 4644 · Fax 702 960 4605 · hello@haloestouch.com</Text>
                <Text>haloestouch.com</Text>
              </View>
            </View>
            <View style={styles.rule} />
          </>
        )}

        {/* Title */}
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.eyebrow}>Field Staff Documentation</Text>
            <Text style={styles.title}>Time In/Out</Text>
            <Text style={styles.subtitle}>All disciplines, sorted by visit date</Text>
          </View>
          <View>
            <Text style={styles.periodLbl}>Reporting Period</Text>
            <Text style={styles.periodVal}>{period}</Text>
          </View>
        </View>

        {/* Patient */}
        <View style={styles.staff}>
          <View style={styles.mono}>
            <Text style={styles.monoTxt}>{initials(clientName)}</Text>
          </View>
          <View style={styles.sf}>
            <Text style={styles.k}>Patient Name</Text>
            <Text style={styles.v}>{clientName}</Text>
          </View>
        </View>

        {/* Visit Log */}
        <View style={styles.sec}>
          <Text style={styles.secNo}>01</Text>
          <Text style={styles.secH}>Visit Log</Text>
          <View style={styles.secFill} />
        </View>

        {/* Table Header */}
        <View style={styles.tHead}>
          <Text style={[styles.th, { width: W.discipline }]}>Employee</Text>
          <Text style={[styles.th, { width: W.position }]}>Position</Text>
          <Text style={[styles.th, { width: W.code }]}>Srvc</Text>
          <Text style={[styles.th, { width: W.date }, styles.ctr]}>Date</Text>
          <Text style={[styles.th, { width: W.tin }, styles.ctr]}>Time{"\n"}In</Text>
          <Text style={[styles.th, { width: W.tout }, styles.ctr]}>Time{"\n"}Out</Text>
          <Text style={[styles.th, { width: W.day }, styles.ctr]}>Day</Text>
          <Text style={[styles.th, { width: W.sig }]}>Signature</Text>
          <Text style={[styles.th, { width: W.cmt }]}>Comment</Text>
        </View>

        {/* Table Rows */}
        {displayRows.map((row, rowIndex) => {
          const filled = !!row.patientCd;

          // Extract date and time from timeIn/dosStart
          const startTime = row.timeIn || row.dosStart;
          const endTime = row.timeOut || row.dosEnd;

          const date = startTime ? moment(startTime).format("YYYY-MM-DD") : "";
          const day = startTime ? moment(startTime).format("ddd") : "";
          const timeIn = startTime ? moment(startTime).format("HH:mm") : "";
          const timeOut = endTime ? moment(endTime).format("HH:mm") : "";

          // Actual service name (no code lookup)
          const serviceName =
            (row.service || "").trim().toLowerCase() === "recertification visit"
              ? "Recert Visit"
              : row.service || "";

          // Who visited - shown in the Discipline column and used as
          // fallback signature text
          const employeeName = shortName(row.requestor || "");

          // Position = the recorded job title, abbreviated where too long
          const position = positionDisplay(row.requestorTitle);

          // Combine comments
          const comment = [row.serviceNotes || "", row.comments || ""]
            .filter(Boolean)
            .join(" ") || "";

          return (
            <View key={`row-${rowIndex}`} style={[styles.tRow, filled && styles.tRowFilled]} wrap={false}>
              <View style={[styles.td, styles.tdFirst, { width: W.discipline }]}>
                <Text>{employeeName}</Text>
              </View>
              <View style={[styles.td, { width: W.position }]}>
                <Text>{position}</Text>
              </View>
              <View style={[styles.td, { width: W.code }]}>
                <Text>{serviceName}</Text>
              </View>
              <View style={[styles.td, { width: W.date }]}>
                <Text style={styles.ctr}>{date}</Text>
              </View>
              <View style={[styles.td, { width: W.tin }]}>
                <Text style={styles.ctr}>{timeIn}</Text>
              </View>
              <View style={[styles.td, { width: W.tout }]}>
                <Text style={styles.ctr}>{timeOut}</Text>
              </View>
              <View style={[styles.td, { width: W.day }]}>
                <Text style={styles.ctr}>{day}</Text>
              </View>
              <View style={[styles.td, { width: W.sig }]}>
                {row.signature_based ? (
                  <Image src={row.signature_based} style={styles.signatureImage} />
                ) : filled ? (
                  <Text style={styles.sig}>{employeeName}</Text>
                ) : (
                  <Text> </Text>
                )}
              </View>
              <View style={[styles.td, styles.tdLast, { width: W.cmt }]}>
                <Text style={styles.cmt}>{comment}</Text>
              </View>
            </View>
          );
        })}

        {/* Total */}
        <View style={styles.total}>
          <View style={styles.totalBox}>
            <Text style={styles.totalLbl}>Total Services</Text>
            <Text style={styles.totalAmt}>{allRows.length}</Text>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.foot}>
          <Text style={styles.footC}>
            <Text style={styles.footB}>Confidential. </Text>
            Contains protected health information — handle per HIPAA &amp; agency policy.
          </Text>
          <Text style={styles.footP}>HALOES TOUCH HOSPICE</Text>
        </View>
      </Page>
    </Document>
  );
};

export default RoutesheetTimeInOutV2Document;
