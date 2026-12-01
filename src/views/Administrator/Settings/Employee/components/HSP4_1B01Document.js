/**
 * HSP4-1B.01 Personnel Records Packet
 *
 * Combines all HSP4-1B.01 Personnel Records reports into a single PDF,
 * with each report starting on its own page:
 *   1. Qualifications — License Verification Log
 *   2. Screen Records — Background Check / OIG & SAM Exclusion Log
 *      (2 pages: hire-time screen + blank monthly re-check log)
 *   3. Health and Safety Records
 *   4. Orientation and Competency Log
 *   5. Acknowledgments Log
 *   6. Personnel File Audit
 *
 * Each section reuses the same `*Pages` component (and underlying
 * buildXModel data logic) as its individual standalone report, so the
 * combined packet always stays in sync with the single-report PDFs.
 */
import React from "react";
import { Document } from "@react-pdf/renderer";
import moment from "moment";
import { QualificationsPages } from "./QualificationsDocument";
import { ScreenRecordsPages } from "./ScreenRecordsDocument";
import { HealthAndSafetyRecordsPages } from "./HealthAndSafetyRecordsDocument";
import { OrientationAndCompetencyPages } from "./OrientationAndCompetencyDocument";
import { AcknowledgmentsPages } from "./AcknowledgmentsDocument";
import { PersonnelFileAuditPages } from "./PersonnelFileAuditDocument";

const fmtDate = (d) => (d ? moment(d).format("MM/DD/YYYY") : "");

const HSP4_1B01Document = ({ employeesData, checklistsData, asOf }) => {
  const reportDate = asOf || new Date();

  return (
    <Document
      title={`HSP4-1B.01 Personnel Records Packet – ${fmtDate(reportDate)}`}
      author="Haloes Touch Hospice Inc."
    >
      <QualificationsPages
        employeesData={employeesData}
        checklistsData={checklistsData}
        asOf={reportDate}
      />
      <ScreenRecordsPages
        employeesData={employeesData}
        checklistsData={checklistsData}
        asOf={reportDate}
      />
      <HealthAndSafetyRecordsPages
        employeesData={employeesData}
        checklistsData={checklistsData}
        asOf={reportDate}
      />
      <OrientationAndCompetencyPages
        employeesData={employeesData}
        checklistsData={checklistsData}
        asOf={reportDate}
      />
      <AcknowledgmentsPages
        employeesData={employeesData}
        checklistsData={checklistsData}
        asOf={reportDate}
      />
      <PersonnelFileAuditPages
        employeesData={employeesData}
        checklistsData={checklistsData}
        asOf={reportDate}
      />
    </Document>
  );
};

export default HSP4_1B01Document;
