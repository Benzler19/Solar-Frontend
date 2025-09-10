import React from "react"
import { useState } from "react"
import { useEffect } from "react"
import Paperbase from "@/component/layout"
import {
  Typography,
  Box,
  Breadcrumbs,
  Link,
  Grid,
  Card,
  CardContent,
  Button,
  Table,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  IconButton,
  InputAdornment,
  TableBody,
  TablePagination
} from "@mui/material"
import MuiInput from "@mui/material/Input"
import { styled, alpha } from "@mui/material/styles"
import Swal from "sweetalert2"
import { useSession } from "next-auth/react"
import Router from "next/router"
import Select, { SelectChangeEvent } from "@mui/material/Select"
import InputBase from "@mui/material/InputBase"
import MenuItem from "@mui/material/MenuItem"
import FormControl from "@mui/material/FormControl"
import { TextField } from "@mui/material"
import Paper from "@mui/material/Paper"

import EventIcon from "@mui/icons-material/Event"
interface LampHistory {
  ischecked: boolean
  Count?: string | undefined
  lamp_id?: string | undefined
  Node_ID?: string | undefined
  Dev_ID?: string | undefined
  BatteryTemp?: number | any
  LampVoltage?: number | any
  LampCurrent?: number | any
  LampPower?: number | any
  LampStatus?: string | undefined
  Brightness?: string | undefined
  BatterySOC?: number | any
  BatteryVolt?: string | undefined
  minnute_time?: number | any
  project_name?: string | undefined
  datetime?: string | undefined
  devices_number?: string | undefined
  project_id?: string | undefined

  Lamp_1?: string | undefined
  Lamp_2?: string | undefined
  Lamp_3?: string | undefined
  Lamp_4?: string | undefined
  Lamp_5?: string | undefined
  Lamp_6?: string | undefined
  Lamp_7?: string | undefined
  Lamp_8?: string | undefined
}

interface dataSearch {
  start_date: string | undefined
  end_date: string | undefined
  parameter: string | undefined
}

const Search = styled("div")(({ theme }) => ({
  position: "relative",
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.common.black, 0.15),
  "&:hover": {
    backgroundColor: alpha(theme.palette.common.black, 0.25),
  },
  marginRight: theme.spacing(15),
  marginLeft: 0,
  width: "100%",
  [theme.breakpoints.up("sm")]: {
    marginLeft: theme.spacing(0),
    width: "auto",
  },
}))

const titlepage = { indexpage: "หน้าแรก", pagename: "การตรวจสอบประสิทธิภาพ" }

const Input = styled(MuiInput)`
  width: 42px;
`
interface Data {
  name: string
  code: string
  population: number
  size: number
  density: number
}

function createData(
  name: string,
  code: string,
  population: number,
  size: number
): Data {
  const density = population / size
  return { name, code, population, size, density }
}

const rows = [createData("India", "IN", 1324171354, 3287263)]

export default function Index() {
  const session = useSession()
  const [lampHistory, setLampHistory] = useState<LampHistory[]>([])
  const [page, setPage] = React.useState(0)
  const [rowsPerPage, setRowsPerPage] = React.useState(10)

  useEffect(() => {
    if (session.status === "unauthenticated") {
      Router.replace("/login")
    }
    // fetchdetail()
  }, [session.status])

  const [data, setData] = useState<dataSearch | null>({
    start_date: "",
    end_date: "",
    parameter: "",
  })
  const confirmsubmit: React.FormEventHandler<HTMLFormElement> = async (
    event
  ) => {
    event.preventDefault()

    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_KEY}/lamp_history`,
        {
          method: "POST",
          body: JSON.stringify(data),
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Content-Type": "application/json",
          },
        }
      )

      const json = await res.json()
      setLampHistory(json)
    } catch (error) {
      console.error(error)
      Swal.fire({
        title: "เกิดข้อผิดพลาด !",
        text: "ไม่สามารถดำเนินการได้ !",
        icon: "error",
      })
    }
  }
  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(+event.target.value)
    setPage(0)
  }

  return (
    <Paperbase>
      <Breadcrumbs aria-label="breadcrumb">
        <Link underline="hover" color="inherit" href="/">
          {titlepage.indexpage}
        </Link>
        <Typography color="text.primary">{titlepage.pagename}</Typography>
      </Breadcrumbs>
      <Paper sx={{ width: "100%" }}>
        <Grid item xl={3} sx={{ textAlign: "center" }}>
          <Box component="form" onSubmit={confirmsubmit}>
            <Card>
              <CardContent>
                <Grid container marginTop={2}>
                  <Grid item xs={12}>
                    <Grid container marginTop={2}>
                      <Grid item xs={1}></Grid>
                      <Grid item xs={10}>
                        <label>Parameter</label>
                        <FormControl fullWidth>
                          <Select
                            labelId="demo-simple-select-label"
                            id="demo-simple-select"
                         
                            value={data?.parameter}
                            onChange={(e: SelectChangeEvent<string>) => {
                              setData({
                                ...data,
                                parameter: e.target.value,
                              } as dataSearch | null)
                            }}
                            required
                          >
                            <MenuItem value={"Count"}>
                              Count
                            </MenuItem>
                            {/* <MenuItem value={"BatteryTemp"}>
                              BatteryTemp
                            </MenuItem>
                            <MenuItem value={"BatterySOC"}>BatterySOC</MenuItem>
                            <MenuItem value={"BatteryVolt"}>
                              BatteryVolt
                            </MenuItem>
                            <MenuItem value={"LampVoltage"}>
                              LampVoltage
                            </MenuItem>
                            <MenuItem value={"LampCurrent"}>
                              LampCurrent
                            </MenuItem>
                            <MenuItem value={"LampPower"}>LampPower</MenuItem>
                            <MenuItem value={"LampStatus"}>LampStatus</MenuItem>
                            <MenuItem value={"Brightness"}>Brightness</MenuItem>
                            <MenuItem value={"ChargeMode"}>ChargeMode</MenuItem>
                            <MenuItem value={"Intelligent"}>
                              Intelligent
                            </MenuItem>
                            <MenuItem value={"Alarm"}>Alarm</MenuItem>
                            <MenuItem
                              value={"Minimum_battery_voltage_of_the_day"}
                            >
                              Minimum_battery_voltage_of_the_day
                            </MenuItem>
                            <MenuItem
                              value={"Maximum_battery_voltage_of_the_day"}
                            >
                              Maximum_battery_voltage_of_the_day
                            </MenuItem>
                            <MenuItem
                              value={"Maximum_charg_current_of_the_day"}
                            >
                              Maximum_charg_current_of_the_day
                            </MenuItem>
                            <MenuItem
                              value={"Maximum_discharg_current_of_the_day"}
                            >
                              Maximum_discharg_current_of_the_day
                            </MenuItem>
                            <MenuItem value={"Charging_AH_of_the_day"}>
                              Charging_AH_of_the_day
                            </MenuItem>
                            <MenuItem value={"Disharging_AH_of_the_day"}>
                              Disharging_AH_of_the_day
                            </MenuItem>
                            <MenuItem value={"Generated_energy_of_day"}>
                              Generated_energy_of_day
                            </MenuItem>
                            <MenuItem value={"Used_energy_of_day"}>
                              Used_energy_of_day
                            </MenuItem>
                            <MenuItem value={"Run_days"}>Run_days</MenuItem>
                            <MenuItem value={"CumulativeGeneration"}>
                              CumulativeGeneration
                            </MenuItem>
                            <MenuItem value={"ElectricityConsumption"}>
                              ElectricityConsumption
                            </MenuItem>
                            <MenuItem value={"LightControlDelay"}>
                              LightControlDelay
                            </MenuItem>
                            <MenuItem value={"LightControlVoltage"}>
                              LightControlVoltage
                            </MenuItem>
                            <MenuItem value={"SerialRead"}>SerialRead</MenuItem> */}

                            {/* <MenuItem value={20}>Twenty</MenuItem>
                            <MenuItem value={30}>Thirty</MenuItem> */}
                          </Select>
                        </FormControl>
                        <hr color="#ddd" />
                      </Grid>

                      <Grid item xs={1}></Grid>
                    </Grid>
                  </Grid>
                  <Grid item xs={12}>
                    <label>Datetime</label>
                    <Grid container marginTop={2}>
                      <Grid md={3}></Grid>
                      <Grid
                        item
                        xs={12}
                        sm={12}
                        md={3}
                        style={{ marginLeft: "auto" }}
                        marginTop={2}
                      >
                        <TextField
                          label="เริ่มต้น"
                          type="date"
                          value={data?.start_date}
                          onChange={(
                            e: React.ChangeEvent<HTMLInputElement>
                          ) => {
                            setData({
                              ...data,
                              start_date: e.target.value,
                            } as dataSearch | null)
                          }}
                          InputLabelProps={{
                            shrink: true,
                          }}
                          required
                        // InputProps={{
                        //   endAdornment: (
                        //     <InputAdornment position="end">
                        //       <IconButton edge="end">
                        //         <EventIcon />
                        //       </IconButton>
                        //     </InputAdornment>
                        //   ),
                        // }}
                        />
                      </Grid>
                      <Grid
                        item
                        xs={12}
                        sm={12}
                        md={3}
                        style={{ marginRight: "auto" }}
                        marginTop={2}
                      >
                        <TextField
                          label="สิ้นสุด"
                          type="date"
                          value={data?.end_date}
                          onChange={(
                            e: React.ChangeEvent<HTMLInputElement>
                          ) => {
                            setData({
                              ...data,
                              end_date: e.target.value,
                            } as dataSearch | null)
                          }}
                          InputLabelProps={{
                            shrink: true,
                          }}
                          // InputProps={{
                          //   endAdornment: (
                          //     <InputAdornment position="end">
                          //       <IconButton edge="end">
                          //         <EventIcon />
                          //       </IconButton>
                          //     </InputAdornment>
                          //   ),
                          // }}
                          required
                        />
                      </Grid>
                      <Grid md={3}></Grid>
                    </Grid>
                  </Grid>
                  <Grid item xs={12} marginTop={2}>
                    <Button variant="contained" type="submit">
                      Search
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Box>
        </Grid>
        <Card>
          <CardContent>
            <TableContainer>
              <CardContent>
                <Table stickyHeader aria-label="sticky table">
                  <TableHead>
                    <TableRow>
                      <TableCell align="center" style={{ fontWeight: "bold" }}>
                        Node ID
                      </TableCell>
                      <TableCell align="center">Lamp 1</TableCell>
                      <TableCell align="center">Lamp 2</TableCell>
                      <TableCell align="center">Lamp 3</TableCell>
                      <TableCell align="center">Lamp 4</TableCell>
                      <TableCell align="center">Lamp 5</TableCell>
                      <TableCell align="center">Lamp 6</TableCell>
                      <TableCell align="center">Lamp 7</TableCell>
                      <TableCell align="center">Lamp 8</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {lampHistory
                      ? lampHistory
                        .slice(
                          page * rowsPerPage,
                          page * rowsPerPage + rowsPerPage
                        )
                        .map((row, index) => {
                          return (
                            <TableRow
                              hover
                              role="checkbox"
                              tabIndex={-1}
                              key={index}
                            >
                              <TableCell align="center">
                                {row.Node_ID}
                              </TableCell>
                              <TableCell align="center">
                                {row.Lamp_1 ? row.Lamp_1 : "ไม่มีข้อมูล"}
                              </TableCell>
                              <TableCell align="center">
                                {row.Lamp_2 ? row.Lamp_2 : "ไม่มีข้อมูล"}
                              </TableCell>
                              <TableCell align="center">
                                {row.Lamp_3 ? row.Lamp_3 : "ไม่มีข้อมูล"}
                              </TableCell>
                              <TableCell align="center">
                                {row.Lamp_4 ? row.Lamp_4 : "ไม่มีข้อมูล"}
                              </TableCell>
                              <TableCell align="center">
                                {row.Lamp_5 ? row.Lamp_5 : "ไม่มีข้อมูล"}
                              </TableCell>
                              <TableCell align="center">
                                {row.Lamp_6 ? row.Lamp_6 : "ไม่มีข้อมูล"}
                              </TableCell>
                              <TableCell align="center">
                                {row.Lamp_7 ? row.Lamp_7 : "ไม่มีข้อมูล"}
                              </TableCell>
                              <TableCell align="center">
                                {row.Lamp_8 ? row.Lamp_8 : "ไม่มีข้อมูล"}
                              </TableCell>
                            </TableRow>
                          )
                        })
                      : ""}
                  </TableBody>
                </Table>
              </CardContent>
              <TablePagination
                rowsPerPageOptions={[10, 25, 100]}
                component="div"
                count={lampHistory.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              />
            </TableContainer>
          </CardContent>
        </Card>
      </Paper>
    </Paperbase>
  )
}
