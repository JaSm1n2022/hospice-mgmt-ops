import React from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
} from "@react-pdf/renderer";
import moment from "moment";

// Create styles
const styles = StyleSheet.create({
  page: {
    backgroundColor: "white",
    padding: 30,
  },
  mainHeader: {
    marginBottom: 20,
    borderBottom: "3px solid #667eea",
    paddingBottom: 10,
  },
  mainTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 5,
    color: "#667eea",
  },
  generatedText: {
    fontSize: 10,
    color: "#666",
  },
  employeeSection: {
    marginTop: 20,
    marginBottom: 15,
    borderTop: "2px solid #ccc",
    paddingTop: 15,
  },
  employeeHeader: {
    marginBottom: 15,
    backgroundColor: "#f5f5f5",
    padding: 8,
  },
  employeeName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
  },
  section: {
    marginTop: 12,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "bold",
    marginBottom: 6,
    backgroundColor: "#667eea",
    color: "white",
    padding: 4,
  },
  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 5,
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
    fontSize: 10,
    flex: 1,
  },
  expirationText: {
    fontSize: 9,
    color: "#666",
    marginLeft: 5,
  },
  alertIcon: {
    fontSize: 9,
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
  pageBreak: {
    marginTop: 30,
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
  contract: "Contract",
  confidentiality: "Confidentiality Agreement",
  eSig: "E-Signature Policy",
  fieldPractices: "Field Practices",
  conflictOfInterest: "Conflict of Interest (8-004.A)",
  handbook: "Employee Handbook",
  handbookReceipt: "Handbook Receipt",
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

const ChecklistPrintAllDocument = ({ employeesData }) => {
  // Debug logging
  console.log("=== ChecklistPrintAllDocument Debug ===");
  console.log("Employees Data:", employeesData);
  console.log("ROLES_REQUIRING_CPR:", ROLES_REQUIRING_CPR);
  console.log("ROLES_REQUIRING_LICENSE:", ROLES_REQUIRING_LICENSE);

  const shouldUseBlackBorder = (itemKey, isChecked, employeePosition) => {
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

  const renderItem = (itemKey, itemData, sectionKey, employeePosition) => {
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
    } else if (!isChecked && (sectionKey === "section5" || shouldUseBlackBorder(itemKey, isChecked, employeePosition))) {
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

  const renderSection = (sectionKey, sectionData, employeePosition) => {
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
            renderItem(itemKey, sectionData[itemKey], sectionKey, employeePosition)
          )}
      </View>
    );
  };

  const renderEmployee = (employee, index) => {
    const employeePosition = employee.employeePosition;

    // Debug log for each employee
    console.log(`Employee ${index}: ${employee.employeeName}, Position: ${employeePosition}`);

    return (
      <View key={employee.id || index} style={styles.employeeSection} break={index > 0}>
        <View style={styles.employeeHeader}>
          <Text style={styles.employeeName}>
            {employee.employeeName || "N/A"}
          </Text>
          <Text style={styles.expirationText}>
            Position: {employee.employeePosition || "N/A"}
          </Text>
        </View>

        {employee.section1 && renderSection("section1", employee.section1, employeePosition)}
        {employee.section2 && renderSection("section2", employee.section2, employeePosition)}
        {employee.section3 && renderSection("section3", employee.section3, employeePosition)}
        {employee.section4 && renderSection("section4", employee.section4, employeePosition)}
        {employee.section5 && renderSection("section5", employee.section5, employeePosition)}
        {employee.section6 && renderSection("section6", employee.section6, employeePosition)}
        {employee.section7 && renderSection("section7", employee.section7, employeePosition)}
        {employee.section8 && renderSection("section8", employee.section8, employeePosition)}
      </View>
    );
  };

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.mainHeader}>
          <Text style={styles.mainTitle}>
            HR Onboarding Checklist - All Employees
          </Text>
          <Text style={styles.generatedText}>
            Generated: {moment().format("MM/DD/YYYY hh:mm A")}
          </Text>
          <Text style={styles.generatedText}>
            Total Employees: {employeesData?.length || 0}
          </Text>
        </View>

        {employeesData && employeesData.length > 0 ? (
          employeesData.map((employee, index) => renderEmployee(employee, index))
        ) : (
          <Text>No employee data available</Text>
        )}

        <View style={styles.footer}>
          <Text>
            Legend: Green box = Completed | Red border = Incomplete | Black border = Conditional/Optional | ⚠ = Expired
          </Text>
        </View>
      </Page>
    </Document>
  );
};

export default ChecklistPrintAllDocument;
