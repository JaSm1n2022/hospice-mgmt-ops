import React, { useState } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Slide,
} from "@material-ui/core";
import { makeStyles } from "@material-ui/core/styles";
import PrintIcon from "@material-ui/icons/Print";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="down" ref={ref} {...props} />;
});

const useStyles = makeStyles((theme) => ({
  dialogTitle: {
    background: "linear-gradient(60deg, #673ab7, #512da8)",
    color: "white",
    padding: "20px 24px",
  },
  titleContent: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  dialogContent: {
    paddingTop: theme.spacing(3),
    paddingBottom: theme.spacing(2),
  },
  nameField: {
    marginTop: theme.spacing(2),
    width: "100%",
  },
  errorText: {
    color: theme.palette.error.main,
    marginTop: theme.spacing(1),
    fontSize: "0.875rem",
  },
}));

function ClientNameModal(props) {
  const classes = useStyles();
  const { isOpen, onClose, onConfirm } = props;
  const [clientName, setClientName] = useState("");
  const [error, setError] = useState("");

  const handleConfirm = () => {
    if (!clientName || !clientName.trim()) {
      setError("Client name is required.");
      return;
    }

    onConfirm(clientName.trim());
    handleClose();
  };

  const handleClose = () => {
    setClientName("");
    setError("");
    onClose();
  };

  const handleNameChange = (e) => {
    setClientName(e.target.value);
    setError("");
  };

  return (
    <Dialog
      open={isOpen}
      TransitionComponent={Transition}
      keepMounted
      onClose={handleClose}
      maxWidth="sm"
      fullWidth
      aria-labelledby="client-name-modal"
    >
      <DialogTitle className={classes.dialogTitle} disableTypography>
        <div className={classes.titleContent}>
          <PrintIcon style={{ fontSize: "28px" }} />
          <Typography variant="h6" style={{ color: "white", fontWeight: 500 }}>
            Enter Client Name
          </Typography>
        </div>
      </DialogTitle>
      <DialogContent className={classes.dialogContent}>
        <Typography variant="body1" gutterBottom>
          Please enter the client name to use for this Time In/Out report.
        </Typography>
        <TextField
          className={classes.nameField}
          label="Client Name"
          type="text"
          value={clientName}
          onChange={handleNameChange}
          variant="outlined"
          error={!!error}
          helperText={error}
          placeholder="e.g. Jane Doe"
          autoFocus
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} color="default">
          Cancel
        </Button>
        <Button
          onClick={handleConfirm}
          color="primary"
          variant="contained"
          disabled={!clientName.trim()}
        >
          Generate
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default ClientNameModal;
