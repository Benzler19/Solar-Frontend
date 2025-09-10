import React from "react"
import { useState } from "react"
import { useEffect } from "react"
import Typography from "@mui/material/Typography"
import Grid from "@mui/material/Grid"
import Card from "@mui/material/Card"
import CardContent from "@mui/material/CardContent"
import Swal from "sweetalert2"
import { MqttRootData } from "types/public-type"
import { useSession } from "next-auth/react"
import Router from "next/router"
import Table from "@mui/material/Table"
import TableBody from "@mui/material/TableBody"
import TableCell from "@mui/material/TableCell"
import TableContainer from "@mui/material/TableContainer"
import TableHead from "@mui/material/TableHead"
import TablePagination from "@mui/material/TablePagination"
import TableRow from "@mui/material/TableRow"
import Paper from "@mui/material/Paper"
import { makeStyles } from "@mui/styles"
interface Node {
  Node_ID: string
  Average_Lamps: string
  date_now: string
}

interface dataSearch {
  projectNumber: string | undefined
  parameter: string | undefined
}
const useStyles = makeStyles((theme) => ({
  tableContainer: {
    maxHeight: "300px",
    overflow: "auto",
  },
  paginationContainer: {
    maxHeight: "40px",
    overflow: "auto",
  },
}))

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
interface Project {
  id?: string | undefined
  project_id?: string | undefined
  project_name?: string | undefined
  address?: string | undefined
  contract?: string | undefined
  gateway_id?: string | undefined
}
export default function Index() {
  const session = useSession()
  const [node, setNode] = useState<Node[]>([])
  const [page, setPage] = React.useState(0)
  const [rowsPerPage, setRowsPerPage] = React.useState(10)
  const [project, setProject] = useState<Project[]>([])
  const [currentTime, setCurrentTime] = useState("")
  const [projectNumber, setProjectNumber] = useState("")
  const [parameter, setParameter] = useState("")
  const [data, setData] = useState<dataSearch | null>({
    projectNumber: "",
    parameter: "",
  })


  const confirmsubmit: React.FormEventHandler<HTMLFormElement> = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_KEY}/lampInformationById`,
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

    } catch (error) {
      console.error(error)
      Swal.fire({
        title: "เกิดข้อผิดพลาด !",
        text: "ไม่สามารถดำเนินการได้ !",
        icon: "error",
      })
    }
  }
  const classes = useStyles()
  const fetchdetail = async () => {
    const res1 = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/lampInformation`)
    const json1 = await res1.json()
    setNode(json1)

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/project`)
    const json = await res.json()
    setProject(json)
  }

  useEffect(() => {
    if (session.status === "unauthenticated") {
      Router.replace("/login")
    }
    fetchdetail()
  }, [session.status])

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage)
  }

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(+event.target.value)
    setPage(0)
  }

  const [searchTerm, setSearchTerm] = useState("")

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value)
  }

  // const filteredData = node
  //   ? node.filter(
  //       (item: Node) =>
  //         item.Node_ID &&
  //         (new Date().getTime() - new Date(item.datetime).getTime()) / 3600000 >
  //           1
  //     )
  //   : []

  return (
    <Paper sx={{ width: "100%" }}>
      <Card
        sx={{ padding: 0 }}
        style={{
          // height: "25vh",
          height: "100%",
        }}
      >
        <CardContent>
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <Typography
                component="div"
                sx={{ padding: "2px", fontSize: "12px" }}
              >
                ข้อมูลเสาไฟของโครงการ
              </Typography>
            </Grid>
            <Grid item xs={12} sm={3} md={3}>
              {/* <FormControl
                sx={{
                  mt: 1,
                  width: "100%",
                  "@media (max-width: 10px)": {
                    width: "auto",
                  },
                  height: "10",
                }}
                size="small"
              >
                <InputLabel
                  id="demo-simple-select-autowidth-label"
                  sx={{
                    // fontSize: { xs: "0.5rem", sm: "1rem" },
                    marginBottom: { xs: "4px", sm: "8px" },
                    display: "flex",
                    alignItems: "center",
                    height: "20px",
                    lineHeight: 1.5,
                    fontSize: "12px",
                    padding: "1px 5px",
                    borderRadius: "3px",
                  }}
                >
                  เลือกหมายเลขโครงการ
                </InputLabel>
                <Select
                  labelId="demo-simple-select-standard-label"
                  id="demo-simple-select-standard"
                  value={data?.projectNumber}
                  onChange={(e: SelectChangeEvent<string>) => {
                    confirmsubmit({} as React.FormEvent<HTMLFormElement>)
                    setData({
                      ...data,
                      projectNumber: e.target.value,
                    } as dataSearch | null)
                  }}
                  label="หมายเลขโครงการ"
                  sx={{
                    height: "20px",
                    lineHeight: 1.5,
                    fontSize: "12px",
                    padding: "1px 5px",
                    borderRadius: "3px",
                  }}
                >
                  <MenuItem value="">
                    <em>ทั้งหมด</em>
                  </MenuItem>
                  {project.map((row) => (
                    <MenuItem key={row.project_id} value={row.project_id}>
                      {row.project_id}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl> */}
            </Grid>
            <Grid item xs={12} sm={3} md={3}>
              {/* <FormControl
                sx={{
                  mt: 1,
                  width: "100%",
                  "@media (max-width: 10px)": {
                    width: "auto",
                  },
                  height: "10",
                }}
                size="small"
              >
                <InputLabel
                  id="demo-simple-select-autowidth-label"
                  sx={{
                    // fontSize: { xs: "0.5rem", sm: "1rem" },
                    marginBottom: { xs: "4px", sm: "8px" },
                    display: "flex",
                    alignItems: "center",
                    height: "20px",
                    lineHeight: 1.5,
                    fontSize: "12px",
                    padding: "1px 5px",
                    borderRadius: "3px",
                  }}
                >
                  Parameter
                </InputLabel>
                <Select
                  labelId="demo-simple-select-standard-label"
                  id="demo-simple-select-standard"
                  value={data?.parameter}
                  onChange={(e: SelectChangeEvent<string>) => {
                    confirmsubmit({} as React.FormEvent<HTMLFormElement>)
                    setData({
                      ...data,
                      parameter: e.target.value,
                    } as dataSearch | null)
                  }}
                  label="หมายเลขโครงการ"
                  sx={{
                    height: "20px",
                    lineHeight: 1.5,
                    fontSize: "12px",
                    padding: "1px 5px",
                    borderRadius: "3px",
                  }}
                >
                  <MenuItem value={"Count"}>Count</MenuItem>
                  <MenuItem value={"BatteryTemp"}>BatteryTemp</MenuItem>
                  <MenuItem value={"BatterySOC"}>BatterySOC</MenuItem>
                  <MenuItem value={"BatteryVolt"}>BatteryVolt</MenuItem>
                  <MenuItem value={"LampVoltage"}>LampVoltage</MenuItem>
                  <MenuItem value={"LampCurrent"}>LampCurrent</MenuItem>
                  <MenuItem value={"LampPower"}>LampPower</MenuItem>
                  <MenuItem value={"LampStatus"}>LampStatus</MenuItem>
                  <MenuItem value={"Brightness"}>Brightness</MenuItem>
                  <MenuItem value={"ChargeMode"}>ChargeMode</MenuItem>
                  <MenuItem value={"Intelligent"}>Intelligent</MenuItem>
                  <MenuItem value={"Alarm"}>Alarm</MenuItem>
                  <MenuItem value={"Minimum_battery_voltage_of_the_day"}>
                    Minimum_battery_voltage_of_the_day
                  </MenuItem>
                  <MenuItem value={"Maximum_battery_voltage_of_the_day"}>
                    Maximum_battery_voltage_of_the_day
                  </MenuItem>
                  <MenuItem value={"Maximum_charg_current_of_the_day"}>
                    Maximum_charg_current_of_the_day
                  </MenuItem>
                  <MenuItem value={"Maximum_discharg_current_of_the_day"}>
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
                  <MenuItem value={"SerialRead"}>SerialRead</MenuItem>
                </Select>
              </FormControl> */}
            </Grid>
          </Grid>

          <TableContainer
            className={classes.tableContainer}
            sx={{ padding: 0 }}
          >
            <Table stickyHeader aria-label="sticky table" sx={{ padding: 0 }}>
              <TableHead>
                <TableRow>
                  <TableCell
                    align="center"
                    sx={{
                      fontSize: "8px",
                      padding: 0,
                      backgroundColor: "#83abe6",
                    }}
                  >
                    หมายเลขโครงการ
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{
                      fontSize: "8px",
                      padding: 0,
                      backgroundColor: "#83abe6",
                    }}
                  >
                    ข้อมูลล่าสุด
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{
                      fontSize: "8px",
                      padding: 0,
                      backgroundColor: "#83abe6",
                    }}
                  >
                    Datetime
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {node
                  ? node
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
                          sx={{ backgroundColor: "#c1d1e8" }}
                        >
                          <TableCell
                            align="center"
                            sx={{ fontSize: "8px", padding: 0 }}
                          >
                            {row.Node_ID}
                          </TableCell>
                          <TableCell
                            align="center"
                            sx={{ fontSize: "8px", padding: 0 }}
                          >
                            {row.Average_Lamps}
                          </TableCell>
                          <TableCell
                            align="center"
                            sx={{ fontSize: "8px", padding: 0 }}
                          >
                            {row.date_now}
                          </TableCell>
                        </TableRow>
                      )
                    })
                  : ""}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            rowsPerPageOptions={[10, 25, 100]}
            component="div"
            count={node.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
            sx={{
              fontSize: "8px",
              "& .MuiTablePagination-selectLabel": { fontSize: "8px" },
              "& .MuiTablePagination-input": {
                fontSize: "8px",
                padding: "1px",
                marginLeft: "2px",
                marginRight: "2px",
              },
              "& .MuiTablePagination-actions": {
                paddingLeft: "0",
                "& button": { padding: "1px" },
              },
              "& .MuiTablePagination-caption": { fontSize: "2px" },
            }}
          />
        </CardContent>
      </Card>
    </Paper>
  )
}
