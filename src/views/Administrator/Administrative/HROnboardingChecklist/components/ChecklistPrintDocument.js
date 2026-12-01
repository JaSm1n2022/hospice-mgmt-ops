import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  PDFViewer,
} from "@react-pdf/renderer";
import moment from "moment";

// Create styles
const styles = StyleSheet.create({
  page: {
    backgroundColor: "white",
    padding: 30,
  },
  header: {
    marginBottom: 20,
    borderBottom: "2px solid #333",
    paddingBottom: 10,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 5,
  },
  employeeName: {
    fontSize: 16,
    color: "#333",
  },
  section: {
    marginTop: 15,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "bold",
    marginBottom: 8,
    backgroundColor: "#667eea",
    color: "white",
    padding: 5,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
    paddingLeft: 10,
  },
  checkboxContainer: {
    width: 14,
    height: 14,
    border: "2px solid #666",
    marginRight: 8,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxContainerChecked: {
    backgroundColor: "#4caf50",
    borderColor: "#4caf50",
  },
  checkboxContainerUnchecked: {
    backgroundColor: "white",
    borderColor: "#f44336",
  },
  checkboxContainerUncheckedBlack: {
    backgroundColor: "white",
    borderColor: "#000000",
  },
  checkmark: {
    fontSize: 12,
    color: "white",
    fontWeight: "bold",
    lineHeight: 1,
  },
  xmark: {
    fontSize: 11,
    color: "#f44336",
    fontWeight: "bold",
    lineHeight: 1,
  },
  itemText: {
    fontSize: 11,
    flex: 1,
  },
  expirationText: {
    fontSize: 10,
    color: "#666",
    marginLeft: 5,
  },
  alertIcon: {
    fontSize: 10,
    color: "#ff9800",
    marginLeft: 5,
  },
  footer: {
    marginTop: 20,
    paddingTop: 10,
    borderTop: "1px solid #ccc",
    fontSize: 10,
    color: "#666",
  },
});

const SECTION_FIELDS = {
  section1: [{ key: "reportTo", label: "Report To", type: "multiselect" }],
  section4: [
    { key: "policyAcknowledgeDate", label: "Policy & Agreement Acknowledge Date", type: "date" },
  ],
};

const SECTION_LABELS = {
  section1: "Section 1: Application Materials",
  section2: "Section 2: Licenses & Credentials",
  section3: "Section 3: Employment Documentation",
  section4: "Section 4: Policies & Procedures",
  section5: "Section 5: Training & Education",
  section6: "Section 6: Health & Background",
  section7: "Section 7: NABS Check",
  section8: "Section 8: Tax Forms",
};

const ITEM_LABELS = {
  applicationForm: "Application Form",
  resume: "Resume",
  licenseVerification: "License Verification",
  diploma: "Diploma",
  pli: "PLI (Professional Liability Insurance) (if any)",
  ssc: "SSC (Social Security Card)",
  cprCard: "CPR Card",
  driversLicense: "Driver's License",
  autoInsurance: "Auto Insurance",
  jobDescription: "Job Description",
  offerLetter: "Offer Letter",
  orientation: "Orientation",
  competency: "Competency Assessment",
  competencyEvaluation: "Competency Evaluation (Hands-on Skills)",
  ninetyDayEval: "90-Day Evaluation",
  performanceEvaluations: "Performance Evaluations",
  conflictOfInterest: "Conflict of Interest (8-004.A)",
  handbookReceipt: "Handbook Receipt",
  contract: "Contract",
  confidentiality: "Confidentiality Agreement",
  eSig: "E-Signature Policy",
  fieldPractices: "Field Practices",
  handbook: "Employee Handbook",
  compliance: "Compliance Training",
  policies: "Company Policies",
  ppe: "PPE (Personal Protective Equipment)",
  hipaa: "HIPAA Training",
  inServicesHire: "In-Services (At Hire)",
  inServicesAnnual: "In-Services (Annual)",
  ceus: "CEUs (Continuing Education Units)",
  inserviceHours: "In-Service Hours (Last 12 Months)",
  lastTraining: "Last Training",
  physicalExam: "Physical Exam",
  hepatitisB: "Hepatitis B Vaccination",
  tbCxr: "TB CXR (Chest X-Ray)",
  tbQuestionnaire: "TB Questionnaire",
  criminalHistory: "Criminal History Check",
  backgroundCheck: "NABS Background Check",
  formI9: "Form I-9",
  w4W9: "W-4/W-9 Tax Forms",
};

// Roles that require License Verification
const ROLES_REQUIRING_LICENSE = [
  "CNA",
  "Certified Nurse Assistant",
  "Certified Nursing Assistant", // Alternative spelling variation
  "Registered Nurse",
  "Case Manager",
  "LPN",
  "Admission Nurse",
  "Director of Nursing",
  "Director of Nurse", // Keep for backward compatibility
];

// Roles that require CPR Card
const ROLES_REQUIRING_CPR = [
  "CNA",
  "Certified Nurse Assistant",
  "Certified Nursing Assistant", // Alternative spelling variation
  "Registered Nurse",
  "Case Manager",
  "LPN",
  "Admission Nurse",
  "Director of Nursing",
  "Director of Nurse", // Keep for backward compatibility
];

const ChecklistPrintDocument = ({ employeeData, checklistData }) => {
  const employeePosition = employeeData?.employeePosition;

  // Debug logging
  console.log("=== ChecklistPrintDocument Debug ===");
  console.log("Employee Data:", employeeData);
  console.log("Employee Position:", employeePosition);
  console.log("ROLES_REQUIRING_CPR:", ROLES_REQUIRING_CPR);
  console.log("ROLES_REQUIRING_LICENSE:", ROLES_REQUIRING_LICENSE);

  const shouldUseBlackBorder = (itemKey, isChecked) => {
    // If item is checked, don't apply black border
    if (isChecked) return false;

    // PLI - always show black border if missing (optional for all)
    if (itemKey === "pli") return true;

    // Performance Evaluation - always show black border if missing (optional for all)
    if (itemKey === "performanceEvaluations") return true;

    // 90-Day Evaluation - always show black border if missing (optional for all)
    if (itemKey === "ninetyDayEval") return true;

    // Conflict of Interest / Handbook Receipt - always show black border if missing (optional for all)
    if (itemKey === "conflictOfInterest" || itemKey === "handbookReceipt") return true;

    // Normalize position for comparison (trim and case-insensitive)
    const normalizedPosition = employeePosition ? employeePosition.trim() : "";

    // License Verification - red border for specific roles (CNA, Certified Nurse Assistant, RN, Case Manager, LPN, Admission Nurse, Director of Nursing)
    // Black border for roles where it's NOT required (optional)
    if (itemKey === "licenseVerification") {
      const isRequired = ROLES_REQUIRING_LICENSE.some(role =>
        role.toLowerCase() === normalizedPosition.toLowerCase()
      );
      const shouldBeBlack = !isRequired;
      console.log(`License Verification - Position: "${employeePosition}", Normalized: "${normalizedPosition}", Should be black: ${shouldBeBlack}, Is required: ${isRequired}`);
      return shouldBeBlack;
    }

    // CPR Card - red border for specific roles (CNA, Certified Nurse Assistant, RN, Case Manager, LPN, Admission Nurse, Director of Nursing)
    // Black border for roles where it's NOT required (optional)
    if (itemKey === "cprCard") {
      const isRequired = ROLES_REQUIRING_CPR.some(role =>
        role.toLowerCase() === normalizedPosition.toLowerCase()
      );
      const shouldBeBlack = !isRequired;
      console.log(`CPR Card - Position: "${employeePosition}", Normalized: "${normalizedPosition}", Should be black: ${shouldBeBlack}, Is required: ${isRequired}`);
      return shouldBeBlack;
    }

    return false;
  };

  const EXTRA_DATE_FIELDS = [
    { key: "verifiedDate", label: "Verified" },
    { key: "initialDate", label: "Initial" },
    { key: "lastDate", label: "Last" },
    { key: "date", label: "Date" },
  ];
  const EXTRA_TEXT_FIELDS = [
    { key: "number", label: "#" },
    { key: "hours", label: "Hours" },
    { key: "topic", label: "Topic" },
  ];

  const renderItem = (itemKey, itemData, sectionKey) => {
    const isChecked = itemData && itemData.checked;
    const hasExpiration = itemData && itemData.expirationDate;
    const isExpired =
      hasExpiration && moment(itemData.expirationDate).isBefore(moment(), "day");

    // Determine checkbox style
    let checkboxStyle;
    if (isChecked && !isExpired) {
      // Checked and not expired -> green
      checkboxStyle = styles.checkboxContainerChecked;
    } else if (isExpired) {
      // Expired date -> red border (regardless of checked status)
      checkboxStyle = styles.checkboxContainerUnchecked;
    } else if (!isChecked && (sectionKey === "section5" || shouldUseBlackBorder(itemKey, isChecked))) {
      // Not checked, not expired, and (section 5 or conditional) -> black border
      checkboxStyle = styles.checkboxContainerUncheckedBlack;
    } else if (!isChecked) {
      // Not checked and not expired -> red border
      checkboxStyle = styles.checkboxContainerUnchecked;
    } else {
      // Default
      checkboxStyle = styles.checkboxContainerChecked;
    }

    return (
      <View style={styles.itemRow} key={itemKey}>
        <View
          style={[
            styles.checkboxContainer,
            checkboxStyle,
          ]}
        />
        <Text style={styles.itemText}>{ITEM_LABELS[itemKey] || itemKey}</Text>
        {EXTRA_TEXT_FIELDS.map((field) =>
          itemData && itemData[field.key] ? (
            <Text style={styles.expirationText} key={field.key}>
              {field.label}: {itemData[field.key]}
            </Text>
          ) : null
        )}
        {hasExpiration && (
          <>
            <Text style={styles.expirationText}>
              Exp: {moment(itemData.expirationDate).format("MM/DD/YYYY")}
            </Text>
            {isExpired && <Text style={styles.alertIcon}>⚠</Text>}
          </>
        )}
        {EXTRA_DATE_FIELDS.map((field) =>
          itemData && itemData[field.key] ? (
            <Text style={styles.expirationText} key={field.key}>
              {field.label}: {moment(itemData[field.key]).format("MM/DD/YYYY")}
            </Text>
          ) : null
        )}
      </View>
    );
  };

  const renderSectionFieldValue = (field, sectionData) => {
    const rawValue = sectionData[field.key];
    if (!rawValue || (Array.isArray(rawValue) && rawValue.length === 0)) {
      return null;
    }
    const displayValue =
      field.type === "date"
        ? moment(rawValue).format("MM/DD/YYYY")
        : field.type === "multiselect" && Array.isArray(rawValue)
        ? rawValue.join(", ")
        : typeof rawValue === "object"
        ? rawValue.label || rawValue.name || rawValue.value || ""
        : rawValue;
    if (!displayValue) return null;
    return (
      <Text style={styles.expirationText} key={field.key}>
        {field.label}: {displayValue}
      </Text>
    );
  };

  const renderSection = (sectionKey, sectionData) => {
    if (!sectionData || Object.keys(sectionData).length === 0) {
      return null;
    }

    const fields = SECTION_FIELDS[sectionKey] || [];
    const fieldKeys = fields.map((f) => f.key);

    return (
      <View style={styles.section} key={sectionKey}>
        <Text style={styles.sectionTitle}>
          {SECTION_LABELS[sectionKey] || sectionKey}
        </Text>
        {fields.map((field) => renderSectionFieldValue(field, sectionData))}
        {Object.keys(sectionData)
          .filter((itemKey) => !fieldKeys.includes(itemKey))
          .map((itemKey) =>
            renderItem(itemKey, sectionData[itemKey], sectionKey)
          )}
      </View>
    );
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>HR Onboarding Checklist</Text>
          <Text style={styles.employeeName}>
            Employee: {employeeData?.employeeName || "N/A"}
          </Text>
          <Text style={styles.employeeName}>
            Position: {employeeData?.employeePosition || "N/A"}
          </Text>
          <Text style={styles.expirationText}>
            Generated: {moment().format("MM/DD/YYYY hh:mm A")}
          </Text>
        </View>

        {checklistData.section1 && renderSection("section1", checklistData.section1)}
        {checklistData.section2 && renderSection("section2", checklistData.section2)}
        {checklistData.section3 && renderSection("section3", checklistData.section3)}
        {checklistData.section4 && renderSection("section4", checklistData.section4)}
        {checklistData.section5 && renderSection("section5", checklistData.section5)}
        {checklistData.section6 && renderSection("section6", checklistData.section6)}
        {checklistData.section7 && renderSection("section7", checklistData.section7)}
        {checklistData.section8 && renderSection("section8", checklistData.section8)}

        <View style={styles.footer}>
          <Text>
            Legend: Green box = Completed | Red border = Incomplete | Black border = Conditional/Optional | ⚠ = Expired
          </Text>
        </View>
      </Page>
    </Document>
  );
};

export default ChecklistPrintDocument;
