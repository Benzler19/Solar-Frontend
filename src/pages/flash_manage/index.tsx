import * as React from "react";
import Paperbase from "@/component/layout";
import {
  Box,
  Button,
  Card,
  CardContent,
  Grid,
  Paper,
  TextField,
  Typography,
  IconButton,
} from "@mui/material";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import SettingsIcon from "@mui/icons-material/Settings";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import DeleteIcon from "@mui/icons-material/Delete";
import HighlightOffIcon from "@mui/icons-material/HighlightOff";

import usePostAPI from "@/hook/flash_manage/useFlashAPI";

export default function Flash() {
  const {
    formData,
    data,
    lamp,
    tmpdata,
    setLamp,
    handleChange,
    handleSubmit,
    handleSet,
    removeTable,
  } = usePostAPI(`${process.env.NEXT_PUBLIC_API_KEY}/mqtt/writemodbus`);
  const titlepage = { indexpage: "หน้าแรก", pagename: "โครงการ" };

  return (
    <>
      <Paperbase>
        <Breadcrumbs aria-label="breadcrumb">
          <Link underline="hover" color="inherit" href="/">
            {titlepage.indexpage}
          </Link>
          <Typography color="text.primary">{titlepage.pagename}</Typography>
        </Breadcrumbs>
        <Paper>
          <Card sx={{ borderTop: 3, borderColor: "primary.main" }}>
            <CardContent>
              <Box style={{ padding: 20 }}>
                <Grid container spacing={2}>
                  <Grid item xs={4} container>
                    <h4>หมายเลขโครงการ</h4>
                    <TextField
                      style={{ width: "80%" }}
                      name="projectnumber"
                      value={tmpdata?.projectnumber}
                      onChange={handleSet}
                    />
                  </Grid>
                  <Grid item xs={4} container>
                    <div style={{ width: "100%" }}>
                      <h4>Phase</h4>
                    </div>
                    <TextField
                      style={{ width: "80%" }}
                      name="phase"
                      value={tmpdata?.phase}
                      onChange={handleSet}
                    />
                  </Grid>
                  <Grid item xs={4} container>
                    <div style={{ width: "100%" }}>
                      <h4>หมายเลขเสา</h4>
                    </div>
                    <TextField
                      style={{ width: "80%" }}
                      name="lampnumber"
                      type="number"
                      //   InputProps={{ inputProps: { min: 1, max: 8 } }}
                      value={formData.lampnumber}
                      onChange={handleChange}
                    />
                  </Grid>
                </Grid>
              </Box>
            </CardContent>
          </Card>
        </Paper>
        <Box sx={{ float: "right", marginTop: 0.5 }}>
          <Button variant="contained" onClick={handleSubmit}>
            <SettingsIcon />
            config
          </Button>
        </Box>
        <Paper sx={{ marginTop: 8 }}>
          <Card>
            <CardContent>
              <h4>Log Error</h4>
              <TextField
                sx={{ width: "100%" }}
                multiline
                rows={10}
                disabled
                value={data?.message}
              />
            </CardContent>
          </Card>
        </Paper>
        <Paper sx={{ marginTop: 4 }}>
          <TableContainer component={Paper}>
            <Table aria-label="collapsible table">
              <TableHead>
                <TableRow>
                  <TableCell align="center">หมายเลขโครงการ</TableCell>
                  <TableCell align="center">หมายเลขเสา</TableCell>
                  <TableCell align="center">จัดการ</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {lamp.map((value, index) => {
                  return (
                    <TableRow key={index}>
                      <TableCell align="center">
                        {value.projectnumber}
                      </TableCell>
                      <TableCell align="center">{value.lampid}</TableCell>
                      <TableCell align="center">
                        <IconButton
                          aria-label="delete"
                          color="error"
                          onClick={() => {
                            removeTable(value.projectnumber, value.lampid);
                          }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
        <Box sx={{ float: "right", marginTop: 0.5 }}>
          <Button
            variant="contained"
            color="error"
            onClick={() => {
              setLamp([]);
            }}
          >
            <HighlightOffIcon />
            clear
          </Button>
        </Box>
      </Paperbase>
    </>
  );
}
