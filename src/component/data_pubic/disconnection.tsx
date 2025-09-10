import React from "react"
import { useState } from "react"
import { useEffect } from "react"
import Typography from "@mui/material/Typography"
import Grid from "@mui/material/Grid"
import Card from "@mui/material/Card"
import CardContent from "@mui/material/CardContent"
import MuiInput from "@mui/material/Input"
import { styled, alpha } from "@mui/material/styles"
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
import Select, { SelectChangeEvent } from "@mui/material/Select"
import MenuItem from "@mui/material/MenuItem"

interface Node {
  createtime: string
  datetime: string
  mqtttopic?: string
  Node_ID: string
  operater: string
  ipaddress: string
  vpnaddress?: string
  ccid: string
  gps: string
  rssi: string
  cputemp: string
  diskfree?: string
  netfree?: string
  ReadSim: string
  Fwver: string
  id?: number
  project_id?: string
  project_name?: string
  address?: string
  contract?: string
  gateway_id?: string
  createdAt?: string
  updatedAt?: string
  agency: any
  phase: string
}

const useStyles = makeStyles((theme) => ({
  tableContainer: {
    maxHeight: "300px", // ปรับค่าตามที่คุณต้องการ
    overflow: "auto", // ปรับค่าตามที่คุณต้องการ
  },
  paginationContainer: {
    maxHeight: "40px",
    overflow: "auto",
  },
}))

const titlepage = { indexpage: "หน้าแรก", pagename: "ข้อมูลเสา Gateway" }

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
type Props = {
  title: String
  selectedPhase: any
}
export default function Index({ title, selectedPhase }: Props) {
  const session = useSession()
  const [node, setNode] = useState<Node[]>([])
  const [page, setPage] = React.useState(0)
  const [rowsPerPage, setRowsPerPage] = React.useState(10)
  const [selectedConnect, setSelectedConnect] = useState('');
  const [currentTime, setCurrentTime] = useState("")
  const classes = useStyles()
  const fetchdetail = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/nodedata`)
    const json = await res.json()
    setNode(json)
  }
  const filteredProjects = node.filter((project) => {
    const allConnect = selectedConnect === "";
    const isConnect = selectedConnect === "connect";
    const isDisconnect = selectedConnect === "disconnect";
    const projectDateTime = project.datetime ? new Date(project.datetime) : null;

    if (!projectDateTime || isNaN(projectDateTime.getTime())) {
      return false; // ข้ามข้อมูลที่ datetime ไม่ถูกต้อง
    }

    const isWithinOneHour =
      (new Date().getTime() - projectDateTime.getTime()) / 3600000 <= 168;
    const isGreaterThanOneHour =
      (new Date().getTime() - projectDateTime.getTime()) / 3600000 > 168;

    const firstStringNodeId = project.Node_ID.substring(0, 1);
    return (
      (selectedPhase === "" || project.phase === selectedPhase) &&
      ((isConnect && isWithinOneHour) ||
        (isDisconnect && isGreaterThanOneHour) ||
        allConnect) &&
      firstStringNodeId === "6"
    );
  });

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

  const filteredData = node
    ? node.filter(
      (item: Node) =>
        item.Node_ID &&
        (new Date().getTime() - new Date(item.datetime).getTime()) / 3600000 >
        1
    )
    : []

  useEffect(() => {
    const interval = setInterval(() => {
      const date = new Date()
      const formattedTime = `${date.getFullYear()}-${(date.getMonth() + 1)
        .toString()
        .padStart(2, "0")}-${date
          .getDate()
          .toString()
          .padStart(
            2,
            "0"
          )} ${date.getHours()}:${date.getMinutes()}:${date.getSeconds()}`
      setCurrentTime(formattedTime)
    }, 1000)

    return () => {
      clearInterval(interval)
    }
  }, [])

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
            <Grid item xs={4}>
              <Typography
                component="div"
                sx={{ padding: "2px", fontSize: "12px" }}
              >
                ข้อมูล Gateway
              </Typography>
            </Grid>
            <Grid item xs={4} sx={{ textAlign: "right" }}>
              <Select
                labelId="demo-simple-select-standard-label"
                id="demo-simple-select-standard"
                label="เลือกเฟส"
                style={{ width: "100%" }}
                sx={{
                  fontSize: "0.5rem",
                  height: "1rem",
                }}
                value={selectedConnect}
                onChange={(event) => setSelectedConnect(event.target.value)}
              >
                <MenuItem value="">
                  <em>ทั้งหมด</em>
                </MenuItem>
                <MenuItem value="connect">
                  <em>เชื่อมต่อ</em>
                </MenuItem>
                <MenuItem value="disconnect">
                  <em>ไม่เชื่อมต่อ</em>
                </MenuItem>
              </Select>
            </Grid>

            <Grid item xs={4} sx={{ textAlign: "right" }}>
              <Typography
                component="div"
                sx={{ padding: "2px", fontSize: "12px" }}
              >
                {filteredProjects.length} Gateway
              </Typography>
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
                    Node ID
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
                  {/* <TableCell
                    align="center"
                    sx={{ fontSize: "8px", padding: 0,backgroundColor:"#83abe6" }}
                  >
                    IP Address
                  </TableCell> */}
                  <TableCell
                    align="center"
                    sx={{
                      fontSize: "8px",
                      padding: 0,
                      backgroundColor: "#83abe6",
                    }}
                  >
                    Operater
                  </TableCell>
                  <TableCell
                    align="center"
                    sx={{
                      fontSize: "8px",
                      padding: 0,
                      backgroundColor: "#83abe6",
                    }}
                  >
                    สถานะการเชื่อมต่อ
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredProjects
                  ? filteredProjects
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
                            {row.datetime}
                          </TableCell>
                          <TableCell
                            align="center"
                            sx={{ fontSize: "8px", padding: 0 }}
                          >
                            {row.operater}
                          </TableCell>
                          <TableCell
                            align="center"
                            style={{
                              color:
                                (new Date().getTime() -
                                  new Date(row.datetime).getTime()) /
                                  3600000 <=
                                  168
                                  ? "green"
                                  : "red",
                              fontSize: "8px",
                              padding: 0,
                            }}
                          >
                            {(new Date().getTime() -
                              new Date(row.datetime).getTime()) /
                              3600000 <=
                              168
                              ? "เชื่อมต่อ"
                              : "ไม่เชื่อมต่อ"}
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
            count={filteredProjects.length}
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
