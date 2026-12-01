import React from "react";
import { Modal, makeStyles, CircularProgress, Typography } from "@material-ui/core";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { Clear, GetApp } from "@material-ui/icons";
import moment from "moment";
import HSP4_1B01Document from "./HSP4_1B01Document";

function getModalStyle() {
  const top = 50;
  const left = 50;

  return {
    top: `${top}%`,
    left: `${left}%`,
    transform: `translate(-${top}%, -${left}%)`,
  };
}

const useStyles = makeStyles((theme) => ({
  paper: {
    position: "absolute",
    width: "520px",
    maxWidth: "95vw",
    backgroundColor: theme.palette.background.paper,
    boxShadow: theme.shadows[5],
    padding: 0,
    borderRadius: "8px",
  },
  header: {
    backgroundColor: "#153348",
    color: "white",
    padding: "15px 20px",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopLeftRadius: "8px",
    borderTopRightRadius: "8px",
  },
  headerTitle: {
    fontSize: "18px",
    fontWeight: 600,
    margin: 0,
  },
  closeIcon: {
    cursor: "pointer",
    "&:hover": {
      opacity: 0.8,
    },
  },
  content: {
    padding: "30px",
  },
  description: {
    marginBottom: "20px",
    fontSize: "14px",
    color: "#666",
  },
  stats: {
    backgroundColor: "#f5f5f5",
    padding: "15px",
    borderRadius: "4px",
    marginBottom: "20px",
  },
  statRow: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "8px",
    fontSize: "13px",
  },
  statRowLast: {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "13px",
  },
  statLabel: {
    color: "#666",
  },
  statValue: {
    fontWeight: 600,
    color: "#333",
  },
  downloadButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "10px",
    padding: "12px 24px",
    backgroundColor: "#26935B",
    color: "white",
    borderRadius: "4px",
    cursor: "pointer",
    textDecoration: "none",
    fontSize: "14px",
    fontWeight: 500,
    border: "none",
    width: "100%",
    justifyContent: "center",
    transition: "background-color 0.2s",
    "&:hover": {
      backgroundColor: "#1F6B46",
    },
  },
  errorText: {
    color: "#d32f2f",
    fontSize: "13px",
    marginTop: "10px",
  },
}));

const REPORT_SECTIONS = [
  "Qualifications",
  "Screen Records",
  "Health and Safety Records",
  "Orientation and Competency",
  "Acknowledgments",
  "Personnel File Audit",
];

function PrintHSP4_1B01Modal({ isOpen, onClose, employeesData, checklistsData }) {
  const classes = useStyles();
  const [modalStyle] = React.useState(getModalStyle);
  const [error, setError] = React.useState(null);

  if (!employeesData || employeesData.length === 0) {
    return null;
  }

  const activeCount = employeesData.filter(
    (e) => (e.status || "").toLowerCase() === "active"
  ).length;

  const fileName = `HSP4-1B.01_PersonnelRecordsPacket_${moment().format(
    "YYYY-MM-DD"
  )}.pdf`;

  return (
    <Modal open={isOpen} onClose={onClose}>
      <div style={modalStyle} className={classes.paper}>
        <div className={classes.header}>
          <h3 className={classes.headerTitle}>HSP4-1B.01 Personnel Records Packet</h3>
          <Clear className={classes.closeIcon} onClick={onClose} />
        </div>
        <div className={classes.content}>
          <Typography className={classes.description}>
            Generates a single PDF combining all HSP4-1B.01 Personnel Records
            reports for active employees, with each report starting on its own
            page: {REPORT_SECTIONS.join(", ")}.
          </Typography>

          <div className={classes.stats}>
            <div className={classes.statRow}>
              <span className={classes.statLabel}>Active Employees:</span>
              <span className={classes.statValue}>{activeCount}</span>
            </div>
            <div className={classes.statRowLast}>
              <span className={classes.statLabel}>Report Sections:</span>
              <span className={classes.statValue}>{REPORT_SECTIONS.length}</span>
            </div>
          </div>

          <PDFDownloadLink
            document={
              <HSP4_1B01Document
                employeesData={employeesData}
                checklistsData={checklistsData}
              />
            }
            fileName={fileName}
            className={classes.downloadButton}
          >
            {({ loading, error: pdfError }) => {
              if (pdfError) {
                console.error("PDF Generation Error:", pdfError);
                setError(pdfError);
              }
              return loading ? (
                <>
                  <CircularProgress size={20} style={{ color: "white" }} />
                  Generating PDF...
                </>
              ) : (
                <>
                  <GetApp />
                  Download Personnel Records Packet PDF
                </>
              );
            }}
          </PDFDownloadLink>

          {error && (
            <Typography className={classes.errorText}>
              Error generating PDF: {error.message}
            </Typography>
          )}
        </div>
      </div>
    </Modal>
  );
}

export default PrintHSP4_1B01Modal;
