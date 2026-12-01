import React, { useState, useEffect, useContext } from "react";
import { makeStyles } from "@material-ui/core/styles";
import { Grid } from "@material-ui/core";
import GridItem from "components/Grid/GridItem.js";
import GridContainer from "components/Grid/GridContainer.js";
import Card from "components/Card/Card.js";
import CardHeader from "components/Card/CardHeader.js";
import CardBody from "components/Card/CardBody.js";
import Button from "components/CustomButtons/Button.js";
import HospiceTable from "components/Table/HospiceTable";
import AddIcon from "@material-ui/icons/Add";
import Snackbar from "components/Snackbar/Snackbar";
import AddAlert from "@material-ui/icons/AddAlert";
import ActionsFunction from "components/Actions/ActionsFunction";
import ChecklistActionsFunction from "./components/ChecklistActionsFunction";
import { connect } from "react-redux";
import { SupaContext } from "App";
import { ACTION_STATUSES } from "utils/constants";
import moment from "moment";
import TextField from "@material-ui/core/TextField";
import SearchIcon from "@material-ui/icons/Search";

import HROnboardingHandler from "./handler/HROnboardingHandler";
import ChecklistModal from "./components/ChecklistModal";
import PrintModal from "./components/PrintModal";
import PrintAllModal from "./components/PrintAllModal";
import ComplianceStatusModal from "./components/ComplianceStatusModal";
import { Print as PrintIcon } from "@material-ui/icons";

// Redux imports for Employee
import { employeeListStateSelector } from "store/selectors/employeeSelector";
import { attemptToFetchEmployee } from "store/actions/employeeAction";
import { resetFetchEmployeeState } from "store/actions/employeeAction";

// Redux imports for Employee Checklist
import {
  employeeChecklistListStateSelector,
  employeeChecklistCreateStateSelector,
  employeeChecklistUpdateStateSelector,
  employeeChecklistDeleteStateSelector,
} from "store/selectors/employeeChecklistSelector";
import {
  attemptToFetchEmployeeChecklist,
  resetFetchEmployeeChecklistState,
  attemptToCreateEmployeeChecklist,
  resetCreateEmployeeChecklistState,
  attemptToUpdateEmployeeChecklist,
  resetUpdateEmployeeChecklistState,
  attemptToDeleteEmployeeChecklist,
  resetDeleteEmployeeChecklistState,
} from "store/actions/employeeChecklistAction";

const styles = {
  cardCategoryWhite: {
    "&,& a,& a:hover,& a:focus": {
      color: "rgba(255,255,255,.62)",
      margin: "0",
      fontSize: "14px",
      marginTop: "0",
      marginBottom: "0",
    },
    "& a,& a:hover,& a:focus": {
      color: "#FFFFFF",
    },
  },
  cardTitleWhite: {
    color: "#FFFFFF",
    marginTop: "0px",
    minHeight: "auto",
    fontWeight: "300",
    fontFamily: "'Roboto', 'Helvetica', 'Arial', sans-serif",
    marginBottom: "3px",
    textDecoration: "none",
  },
  icons: {
    width: "17px",
    height: "17px",
    color: "#FFFFFF",
  },
};

const useStyles = makeStyles(styles);

// Define checklist structure for calculating section statuses
const CHECKLIST_STRUCTURE = {
  section1: {
    sectionFields: [{ key: "reportTo" }],
    items: [
      { key: "applicationForm", hasExpiration: false, mandatory: true },
      { key: "resume", hasExpiration: false, mandatory: true },
    ],
  },
  section2: {
    items: [
      {
        key: "licenseVerification",
        hasExpiration: true,
        hasNumber: true,
        mandatory: true,
      },
      { key: "diploma", hasExpiration: false, mandatory: true },
      { key: "pli", hasExpiration: true, mandatory: false },
      { key: "ssc", hasExpiration: false, mandatory: true },
      { key: "cprCard", hasExpiration: true, mandatory: true },
      { key: "driversLicense", hasExpiration: true, mandatory: true },
      { key: "autoInsurance", hasExpiration: true, mandatory: true },
    ],
  },
  section3: {
    items: [
      { key: "jobDescription", hasExpiration: false, mandatory: true },
      { key: "offerLetter", hasExpiration: false, mandatory: true },
      { key: "orientation", hasExpiration: false, mandatory: true },
      { key: "competency", hasExpiration: false, mandatory: true },
      { key: "competencyEvaluation", hasExpiration: false, mandatory: true },
      { key: "ninetyDayEval", hasExpiration: false, mandatory: false },
      { key: "performanceEvaluations", hasExpiration: false, mandatory: true },
      { key: "contract", hasExpiration: true, mandatory: false },
    ],
  },
  section4: {
    sectionFields: [{ key: "policyAcknowledgeDate" }],
    items: [
      { key: "confidentiality", hasExpiration: false, mandatory: true },
      { key: "eSig", hasExpiration: false, mandatory: true },
      { key: "fieldPractices", hasExpiration: false, mandatory: true },
      { key: "conflictOfInterest", hasExpiration: false, mandatory: false },
      { key: "handbook", hasExpiration: false, mandatory: true },
      { key: "handbookReceipt", hasExpiration: false, mandatory: false },
      { key: "compliance", hasExpiration: false, mandatory: true },
      { key: "policies", hasExpiration: false, mandatory: true },
      { key: "ppe", hasExpiration: false, mandatory: true },
      { key: "hipaa", hasExpiration: false, mandatory: true },
    ],
  },
  section5: {
    items: [
      { key: "inServicesHire", hasExpiration: false, mandatory: false },
      { key: "inServicesAnnual", hasExpiration: false, mandatory: false },
      { key: "ceus", hasExpiration: false, mandatory: false },
      { key: "inserviceHours", hasExpiration: false, mandatory: false },
      { key: "lastTraining", hasExpiration: false, mandatory: false },
    ],
  },
  section6: {
    items: [
      { key: "physicalExam", hasExpiration: false, mandatory: true },
      { key: "hepatitisB", hasExpiration: false, mandatory: true },
      { key: "tbCxr", hasExpiration: false, mandatory: true },
      { key: "tbQuestionnaire", hasExpiration: false, mandatory: true },
      { key: "criminalHistory", hasExpiration: false, mandatory: true },
    ],
  },
  section7: {
    items: [{ key: "backgroundCheck", hasExpiration: false, mandatory: true }],
  },
  section8: {
    items: [
      { key: "formI9", hasExpiration: false, mandatory: true },
      { key: "w4W9", hasExpiration: false, mandatory: true },
    ],
  },
};

function HROnboardingChecklistFunction(props) {
  const classes = useStyles();
  const context = useContext(SupaContext);

  const [dataSource, setDataSource] = useState([]);
  const [filteredDataSource, setFilteredDataSource] = useState([]);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [columns, setColumns] = useState(HROnboardingHandler.columns(true));
  const [employeeList, setEmployeeList] = useState([]);
  const [isEmployeeCollection, setIsEmployeeCollection] = useState(true);
  const [isChecklistCollection, setIsChecklistCollection] = useState(true);
  const [
    isCreateChecklistCollection,
    setIsCreateChecklistCollection,
  ] = useState(true);
  const [
    isUpdateChecklistCollection,
    setIsUpdateChecklistCollection,
  ] = useState(true);
  const [
    isDeleteChecklistCollection,
    setIsDeleteChecklistCollection,
  ] = useState(true);
  const [isFormModal, setIsFormModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(undefined);
  const [mode, setMode] = useState("create");
  const [tc, setTC] = useState(false);
  const [message, setMessage] = useState("");
  const [color, setColor] = useState("success");
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
  const [selectedPrintData, setSelectedPrintData] = useState(null);
  const [isPrintAllModalOpen, setIsPrintAllModalOpen] = useState(false);
  const [selectedRows, setSelectedRows] = useState([]);
  const [isComplianceModalOpen, setIsComplianceModalOpen] = useState(false);
  const [complianceData, setComplianceData] = useState([]);

  const showNotification = (place, color, msg) => {
    setMessage(msg);
    switch (place) {
      case "tc":
        if (!tc) {
          setTC(true);
          setColor(color);
          setTimeout(function () {
            setTC(false);
          }, 6000);
        }
        break;
      default:
        break;
    }
  };

  const createFormHandler = (data, mode) => {
    setSelectedItem(data);
    setMode(mode || "create");
    setIsFormModal(true);
  };

  const closeFormModalHandler = () => {
    setIsFormModal(false);
  };

  const deleteRecordItemHandler = (data) => {
    if (
      window.confirm(
        `Are you sure you want to delete the checklist for ${data.employeeName}?`
      )
    ) {
      props.deleteChecklist(data.id);
      setIsDeleteChecklistCollection(false);
    }
  };

  const printChecklistHandler = (data) => {
    console.log("Print checklist for:", data);
    setSelectedPrintData(data);
    setIsPrintModalOpen(true);
  };

  const closePrintModal = () => {
    setIsPrintModalOpen(false);
    setSelectedPrintData(null);
  };

  const printAllChecklistsHandler = () => {
    console.log("Print all checklists");
    setIsPrintAllModalOpen(true);
  };

  const closePrintAllModal = () => {
    setIsPrintAllModalOpen(false);
  };

  const handleCheckboxSelection = (ids, isAll, isChecked) => {
    console.log("Selection changed:", { ids, isAll, isChecked });
    if (isAll) {
      // All selected
      setSelectedRows(dataSource);
    } else if (!isChecked) {
      // Deselected
      setSelectedRows(prev => prev.filter(row => !ids.includes(row.id)));
    } else {
      // Selected individual rows
      const rowsToAdd = dataSource.filter(row => ids.includes(row.id));
      setSelectedRows(prev => {
        const existing = prev.filter(row => !ids.includes(row.id));
        return [...existing, ...rowsToAdd];
      });
    }
  };

  const generateComplianceReport = () => {
    if (selectedRows.length === 0) {
      alert("Please select at least one employee from the table");
      return;
    }

    // Create compliance report data
    const reportData = selectedRows.map(employee => {
      const missingFiles = [];

      // Check all sections for missing or expired items
      Object.keys(CHECKLIST_STRUCTURE).forEach(sectionKey => {
        const sectionData = employee[sectionKey];
        const sectionItems = CHECKLIST_STRUCTURE[sectionKey].items;

        sectionItems.forEach(item => {
          const itemData = sectionData?.[item.key];
          const itemLabel = HROnboardingHandler.getItemLabel(item.key);

          // Check if item is missing (not checked)
          if (!itemData || !itemData.checked) {
            missingFiles.push(itemLabel);
          } else if (item.hasExpiration && itemData.expirationDate) {
            // Check if item is expired
            const isExpired = moment(itemData.expirationDate).isBefore(moment(), "day");
            if (isExpired) {
              missingFiles.push(`${itemLabel} (Expired: ${moment(itemData.expirationDate).format("MM/DD/YYYY")})`);
            }
          }
        });
      });

      return {
        employeeName: employee.employeeName,
        employeePosition: employee.employeePosition,
        missingFiles
      };
    });

    // Filter out employees with no missing files
    const employeesWithIssues = reportData.filter(emp => emp.missingFiles.length > 0);

    if (employeesWithIssues.length === 0) {
      alert("All selected employees have complete and up-to-date files!");
      return;
    }

    // Open modal with compliance data
    setComplianceData(employeesWithIssues);
    setIsComplianceModalOpen(true);
  };

  const closeComplianceModal = () => {
    setIsComplianceModalOpen(false);
    setComplianceData([]);
  };

  const handleSearchChange = (event) => {
    const keyword = event.target.value;
    setSearchKeyword(keyword);
  };

  // Filter data based on search keyword
  useEffect(() => {
    if (searchKeyword.trim() === "") {
      setFilteredDataSource(dataSource);
    } else {
      const filtered = dataSource.filter((item) => {
        const employeeName = item.employeeName?.toLowerCase() || "";
        const employeePosition = item.employeePosition?.toLowerCase() || "";
        const keyword = searchKeyword.toLowerCase();

        return employeeName.includes(keyword) || employeePosition.includes(keyword);
      });
      setFilteredDataSource(filtered);
    }
  }, [searchKeyword, dataSource]);

  // Handle status changes
  useEffect(() => {
    // Fetch employees completed
    if (
      !isEmployeeCollection &&
      props.employees &&
      props.employees.status === ACTION_STATUSES.SUCCEED
    ) {
      props.resetListEmployees();
      setIsEmployeeCollection(true);
    }

    // Fetch checklists completed
    if (
      !isChecklistCollection &&
      props.checklists &&
      props.checklists.status === ACTION_STATUSES.SUCCEED
    ) {
      props.resetListChecklists();
      setIsChecklistCollection(true);
    }

    // Create completed
    if (
      !isCreateChecklistCollection &&
      props.createChecklistState &&
      props.createChecklistState.status === ACTION_STATUSES.SUCCEED
    ) {
      props.resetCreateChecklist();
      setIsCreateChecklistCollection(true);
      showNotification("tc", "success", "Checklist created successfully");
      // Refetch after create
      if (context.userProfile?.companyId) {
        props.resetListChecklists();
        setIsChecklistCollection(true);
        props.listChecklists({ companyId: context.userProfile?.companyId });
      }
    }

    // Update completed
    if (
      !isUpdateChecklistCollection &&
      props.updateChecklistState &&
      props.updateChecklistState.status === ACTION_STATUSES.SUCCEED
    ) {
      props.resetUpdateChecklist();
      setIsUpdateChecklistCollection(true);
      showNotification("tc", "success", "Checklist updated successfully");
      // Refetch after update
      if (context.userProfile?.companyId) {
        props.resetListChecklists();
        setIsChecklistCollection(true);
        props.listChecklists({ companyId: context.userProfile?.companyId });
      }
    }

    // Delete completed
    if (
      !isDeleteChecklistCollection &&
      props.deleteChecklistState &&
      props.deleteChecklistState.status === ACTION_STATUSES.SUCCEED
    ) {
      props.resetDeleteChecklist();
      setIsDeleteChecklistCollection(true);
      showNotification("tc", "success", "Checklist deleted successfully");
      // Refetch after delete
      if (context.userProfile?.companyId) {
        props.resetListChecklists();
        setIsChecklistCollection(true);
        props.listChecklists({ companyId: context.userProfile?.companyId });
      }
    }
  }, [
    isEmployeeCollection,
    isChecklistCollection,
    isCreateChecklistCollection,
    isUpdateChecklistCollection,
    isDeleteChecklistCollection,
    props.employees,
    props.checklists,
    props.createChecklistState,
    props.updateChecklistState,
    props.deleteChecklistState,
  ]);

  // Initial fetch
  useEffect(() => {
    if (context.userProfile?.companyId) {
      props.listEmployees({ companyId: context.userProfile?.companyId });
      props.listChecklists({ companyId: context.userProfile?.companyId });
    }
  }, []);

  // Process employee data
  if (
    isEmployeeCollection &&
    props.employees &&
    props.employees.status === ACTION_STATUSES.SUCCEED
  ) {
    const fetchedEmployees = props.employees.data || [];
    console.log("=== Employee Data Debug ===");
    console.log("First employee:", fetchedEmployees[0]);
    console.log("Employee fields:", Object.keys(fetchedEmployees[0] || {}));

    const employeeOptions = fetchedEmployees.map((emp) => ({
      id: emp.id,
      name: emp.name || `${emp.fn || ""} ${emp.ln || ""}`.trim(),
      value: emp.name || `${emp.fn || ""} ${emp.ln || ""}`.trim(),
      label: emp.name || `${emp.fn || ""} ${emp.ln || ""}`.trim(),
      position: emp.position || emp.title || emp.pos,
    }));

    setEmployeeList(employeeOptions);
    setIsEmployeeCollection(false);
  }

  // Process checklist data
  if (
    isChecklistCollection &&
    props.checklists &&
    props.checklists.status === ACTION_STATUSES.SUCCEED
  ) {
    const fetchedChecklists = props.checklists.data || [];

    // Transform database format to table format
    const tableData = fetchedChecklists.map((checklist) => {
      // Calculate section statuses
      const section1Status = HROnboardingHandler.calculateSectionStatus(
        checklist.section1,
        CHECKLIST_STRUCTURE.section1.items
      );
      const section2Status = HROnboardingHandler.calculateSectionStatus(
        checklist.section2,
        CHECKLIST_STRUCTURE.section2.items
      );
      const section3Status = HROnboardingHandler.calculateSectionStatus(
        checklist.section3,
        CHECKLIST_STRUCTURE.section3.items
      );
      const section4Status = HROnboardingHandler.calculateSectionStatus(
        checklist.section4,
        CHECKLIST_STRUCTURE.section4.items
      );
      const section5Status = HROnboardingHandler.calculateSectionStatus(
        checklist.section5,
        CHECKLIST_STRUCTURE.section5.items
      );
      const section6Status = HROnboardingHandler.calculateSectionStatus(
        checklist.section6,
        CHECKLIST_STRUCTURE.section6.items
      );
      const section7Status = HROnboardingHandler.calculateSectionStatus(
        checklist.section7,
        CHECKLIST_STRUCTURE.section7.items
      );
      const section8Status = HROnboardingHandler.calculateSectionStatus(
        checklist.section8,
        CHECKLIST_STRUCTURE.section8.items
      );

      // Calculate overall progress
      const totalItems = Object.values(CHECKLIST_STRUCTURE).reduce(
        (sum, section) => sum + section.items.length,
        0
      );
      const completedItems =
        section1Status.completed +
        section2Status.completed +
        section3Status.completed +
        section4Status.completed +
        section5Status.completed +
        section6Status.completed +
        section7Status.completed +
        section8Status.completed;
      const overallProgress = `${Math.round(
        (completedItems / totalItems) * 100
      )}%`;

      // Get employee name from checklist or look up from employee list
      const employeeName = checklist.employeeName || "Unknown Employee";

      // Get employee position from checklist, or look it up from employee list if missing
      let employeePosition = checklist.employeePosition;
      if (!employeePosition && checklist.employeeId) {
        const matchingEmployee = employeeList.find(emp => emp.id === checklist.employeeId);
        if (matchingEmployee) {
          employeePosition = matchingEmployee.position;
          console.log(`Looked up position for ${employeeName}: ${employeePosition}`);
        }
      }

      return {
        ...checklist,
        id: checklist.id,
        employeeId: checklist.employeeId,
        employeeName: employeeName,
        employeePosition: employeePosition,
        section1Status,
        section2Status,
        section3Status,
        section4Status,
        section5Status,
        section6Status,
        section7Status,
        section8Status,
        overallProgress,
        lastUpdated: checklist.updated_at || checklist.created_at,
        // Store original checklist data for editing
        checklistData: {
          ...checklist.section1,
          ...checklist.section2,
          ...checklist.section3,
          ...checklist.section4,
          ...checklist.section5,
          ...checklist.section6,
          ...checklist.section7,
          ...checklist.section8,
        },
        employee: {
          id: checklist.employeeId,
          name: employeeName,
          value: employeeName,
          label: employeeName,
          position: employeePosition,
        },
      };
    });

    const mappedData = HROnboardingHandler.mapData(tableData);

    // Add actions to columns
    const cols = HROnboardingHandler.columns(true).map((col) => {
      if (col.name === "actions") {
        return {
          ...col,
          editable: () => false,
          render: (cellProps) => (
            <ChecklistActionsFunction
              deleteRecordItemHandler={deleteRecordItemHandler}
              createFormHandler={createFormHandler}
              printChecklistHandler={printChecklistHandler}
              data={{ ...cellProps.data }}
              isNoDeleteEnabled={false}
            />
          ),
        };
      } else {
        return {
          ...col,
          editable: () => false,
        };
      }
    });

    setColumns(cols);
    setDataSource(mappedData);
    setIsChecklistCollection(false);
  }

  const handleChecklistSubmit = (data) => {
    console.log("Submitting checklist:", data);

    // Transform checklistData back to section format
    const sections = {};
    Object.keys(CHECKLIST_STRUCTURE).forEach((sectionKey) => {
      const sectionData = {};
      (CHECKLIST_STRUCTURE[sectionKey].sectionFields || []).forEach((field) => {
        const fieldValue = data.checklistData[field.key];
        const hasValue = Array.isArray(fieldValue)
          ? fieldValue.length > 0
          : !!fieldValue;
        if (hasValue) {
          sectionData[field.key] = fieldValue;
        }
      });
      CHECKLIST_STRUCTURE[sectionKey].items.forEach((item) => {
        if (data.checklistData[item.key]) {
          sectionData[item.key] = data.checklistData[item.key];
        }
      });
      sections[sectionKey] = sectionData;
    });

    const payload = {
      employeeId: data.employeeId,
      employeeName: data.employeeName,
      employeePosition: data.employeePosition,
      companyId: context.userProfile?.companyId,
      section1: sections.section1,
      section2: sections.section2,
      section3: sections.section3,
      section4: sections.section4,
      section5: sections.section5,
      section6: sections.section6,
      section7: sections.section7,
      section8: sections.section8,

      updatedUser: {
        name: context.userProfile?.name,
        userId: context.userProfile?.id,
        date: new Date(),
      },
    };

    if (mode === "edit" && selectedItem?.id) {
      // Update existing
      payload.id = selectedItem.id;
      props.updateChecklist(payload);
      setIsUpdateChecklistCollection(false);
    } else {
      // Create new
      payload.createdUser = {
        name: context.userProfile?.name,
        userId: context.userProfile?.id,
        date: new Date(),
      };
      props.createChecklist(payload);
      setIsCreateChecklistCollection(false);
    }

    // Close modal
    closeFormModalHandler();
  };

  return (
    <>
      <Snackbar
        place="tc"
        color={color}
        icon={AddAlert}
        message={message}
        open={tc}
        closeNotification={() => setTC(false)}
        close
      />
      <ChecklistModal
        open={isFormModal}
        onClose={closeFormModalHandler}
        onSubmit={handleChecklistSubmit}
        item={selectedItem}
        mode={mode}
        employeeList={employeeList}
      />
      <PrintModal
        isOpen={isPrintModalOpen}
        onClose={closePrintModal}
        employeeData={selectedPrintData}
        checklistData={selectedPrintData ? {
          section1: selectedPrintData.section1,
          section2: selectedPrintData.section2,
          section3: selectedPrintData.section3,
          section4: selectedPrintData.section4,
          section5: selectedPrintData.section5,
          section6: selectedPrintData.section6,
          section7: selectedPrintData.section7,
          section8: selectedPrintData.section8,
        } : null}
      />
      <PrintAllModal
        isOpen={isPrintAllModalOpen}
        onClose={closePrintAllModal}
        employeesData={dataSource}
      />
      <ComplianceStatusModal
        isOpen={isComplianceModalOpen}
        onClose={closeComplianceModal}
        complianceData={complianceData}
      />
      <div style={{ marginTop: "10px" }}>
        <GridContainer>
          <GridItem xs={12} sm={12} md={12}>
            <Card>
              <CardHeader color="primary">
                <Grid container justifyContent="space-between">
                  <div>
                    <h4 className={classes.cardTitleWhite}>
                      HR Onboarding Checklist
                    </h4>
                    <p className={classes.cardCategoryWhite}>
                      Employee onboarding documentation and compliance tracking
                    </p>
                  </div>
                </Grid>
              </CardHeader>
              <CardBody>
                <GridContainer
                  alignItems="center"
                  style={{ paddingLeft: 12, marginBottom: 20 }}
                >
                  <Grid item xs={12} md={6}>
                    <div style={{ display: "inline-flex", gap: 10 }}>
                      <Button
                        color="info"
                        onClick={() => createFormHandler({}, "create")}
                      >
                        <AddIcon className={classes.icons} /> Add Checklist
                      </Button>
                      <Button
                        color="success"
                        onClick={printAllChecklistsHandler}
                        disabled={dataSource.length === 0}
                      >
                        <PrintIcon className={classes.icons} /> Print All
                      </Button>
                      <Button
                        color="warning"
                        onClick={generateComplianceReport}
                        disabled={selectedRows.length === 0}
                      >
                        Compliance Status
                      </Button>
                    </div>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      label="Search by Employee Name or Position"
                      variant="outlined"
                      size="small"
                      fullWidth
                      value={searchKeyword}
                      onChange={handleSearchChange}
                      InputProps={{
                        startAdornment: <SearchIcon style={{ marginRight: 8, color: "#999" }} />,
                      }}
                    />
                  </Grid>
                </GridContainer>

                <HospiceTable
                  main={true}
                  columns={columns}
                  dataSource={filteredDataSource}
                  loading={false}
                  onCheckboxSelectionHandler={handleCheckboxSelection}
                />
              </CardBody>
            </Card>
          </GridItem>
        </GridContainer>
      </div>
    </>
  );
}

const mapStateToProps = (store) => ({
  employees: employeeListStateSelector(store),
  checklists: employeeChecklistListStateSelector(store),
  createChecklistState: employeeChecklistCreateStateSelector(store),
  updateChecklistState: employeeChecklistUpdateStateSelector(store),
  deleteChecklistState: employeeChecklistDeleteStateSelector(store),
});

const mapDispatchToProps = (dispatch) => ({
  listEmployees: (data) => dispatch(attemptToFetchEmployee(data)),
  resetListEmployees: () => dispatch(resetFetchEmployeeState()),
  listChecklists: (data) => dispatch(attemptToFetchEmployeeChecklist(data)),
  resetListChecklists: () => dispatch(resetFetchEmployeeChecklistState()),
  createChecklist: (data) => dispatch(attemptToCreateEmployeeChecklist(data)),
  resetCreateChecklist: () => dispatch(resetCreateEmployeeChecklistState()),
  updateChecklist: (data) => dispatch(attemptToUpdateEmployeeChecklist(data)),
  resetUpdateChecklist: () => dispatch(resetUpdateEmployeeChecklistState()),
  deleteChecklist: (data) => dispatch(attemptToDeleteEmployeeChecklist(data)),
  resetDeleteChecklist: () => dispatch(resetDeleteEmployeeChecklistState()),
});

export default connect(
  mapStateToProps,
  mapDispatchToProps
)(HROnboardingChecklistFunction);
