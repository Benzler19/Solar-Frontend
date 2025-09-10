import React from "react"
import { useState } from "react"
import { useEffect } from "react"
import Paperbase from "@/component/layout"
import Box from "@mui/material/Box"
import Typography from "@mui/material/Typography"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Link from "@mui/material/Link"
import Grid from "@mui/material/Grid"
import Card from "@mui/material/Card"
import CardActions from "@mui/material/CardActions"
import CardContent from "@mui/material/CardContent"
import Button from "@mui/material/Button"
import Slider from "@mui/material/Slider"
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
import SearchIcon from "@mui/icons-material/Search"
import InputBase from "@mui/material/InputBase"
import Paper from '@mui/material/Paper';
import FormControl from "@mui/material/FormControl"
import InputLabel from "@mui/material/InputLabel"
import MenuItem from "@mui/material/MenuItem"
import Select, { SelectChangeEvent } from "@mui/material/Select"
import { TextField } from "@mui/material";

interface Node {
  datetime?: null | any
  Node_ID?: string | undefined
  operater?: string | undefined
  ipaddress?: string | undefined
  ccid?: string | undefined
  gps?: string | undefined
  rssi?: string | undefined
  ReadSim?: null | any
  status?: null | any
  phase?: string | undefined;
}

interface Project {
  project_id: string | undefined
  project_name: string | undefined
  address: string | undefined
  contract: string | undefined
  gateway_id: string | undefined
  datetime?: string | undefined
  phase?: string | undefined;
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

const SearchIconWrapper = styled("div")(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: "100%",
  position: "absolute",
  pointerEvents: "none",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
}))

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: "inherit",
  "& .MuiInputBase-input": {
    padding: theme.spacing(1, 1, 1, 0),
    // vertical padding + font size from searchIcon
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    transition: theme.transitions.create("width"),
    width: "100%",
    [theme.breakpoints.up("md")]: {
      width: "37ch",
    },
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

const rows = [createData("India", "IN", 1324171354, 3287263)]

export default function Index() {
  const session = useSession()
  const [node, setNode] = useState<Node[]>([])
  const [page, setPage] = React.useState(0)
  const [rowsPerPage, setRowsPerPage] = React.useState(10)
  const [projectdata, setProjectData] = useState<Project[]>([])
  const [currentTime, setCurrentTime] = useState("")
  const [phaseSelect, setPhaseSelect] = useState("");

  const fetchdetail = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/nodedata`)
    const json = await res.json()
    setNode(json)

    const res_project = await fetch(
      `${process.env.NEXT_PUBLIC_API_KEY}/project`
    )
    const json_project: Project[] = await res_project.json()
    setProjectData(json_project)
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
  const handleChangePhase = (event: SelectChangeEvent<string>): void => {
    setPhaseSelect(event.target.value);
  };

  const uniqueGatewayIds = Array.from(
    new Set(projectdata.map((row) => row.phase))
  ).sort((a: any, b: any) => a - b);

  let filterPhase = node && phaseSelect
  ? node.filter((item: Node) => {
      return item.phase == phaseSelect;
    })
  : node;
  // กรองข้อมูลตามเงื่อนไขการค้นหา
  const filteredData = filterPhase
    ? filterPhase.filter(
        (item: Node) =>
          item.Node_ID &&
          item.Node_ID.toLowerCase().includes(searchTerm.toLowerCase())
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

  const formatDateTime = (dateTimeString :any,type : any) => {
    if(type == 1){
      const dateTime = new Date(dateTimeString);
      const day =  String(dateTime.getDate()).padStart(2, '0');
      const month = String(dateTime.getMonth() + 1).padStart(2, '0');
      const year = dateTime.getFullYear()+543;
      const hours = String(dateTime.getHours()).padStart(2, '0')
      const minutes = String(dateTime.getMinutes()).padStart(2, '0')
      return `${day}/${month}/${year} ${hours}:${minutes}`;
    }
    else if(type == 2){
      const dateTime = new Date(dateTimeString);
      const day = dateTime.getDate();
      const month = dateTime.getMonth() + 1;
      const year = dateTime.getFullYear()+543;
      return `${day}/${month}/${year}`;
    }
  };

  return (
    <Paperbase>
       {/* bread cums */}
       <Breadcrumbs aria-label="breadcrumb">
       <Link underline="hover" color="inherit" href="/">
           {titlepage.indexpage}
         </Link>
         <Typography color="text.primary">{titlepage.pagename}</Typography>

         <div>Current time: {currentTime}</div>
       </Breadcrumbs>
      <Paper sx={{ width: '100%' }}>
        <Card>
          <CardContent>
            <TableContainer>
              <Grid container spacing={1} sx={{ marginTop: ".5rem" }}>
              <Grid item xl={6} sx={{ textAlign: "left" }}>
                  <FormControl sx={{ minWidth: 120, m: 1 }} size="small">
                    <TextField
                      placeholder="Search…"
                      inputProps={{ "aria-label": "search" }}
                      onChange={handleSearchChange}
                      size="small"
                    />
                  </FormControl>
                  <FormControl sx={{ minWidth: 120, m: 1 }} size="small">
                    <InputLabel
                      id="demo-simple-select-autowidth-label"
                      sx={{
                        fontSize: { xs: "0.5rem", sm: "1rem" },
                        marginBottom: { xs: "4px", sm: "8px" },
                      }}
                    >
                      เลือก phase
                    </InputLabel>
                    <Select
                      labelId="demo-simple-select-standard-label"
                      id="demo-simple-select-standard"
                      onChange={handleChangePhase}
                      label="เลือกเฟส"
                      style={{ width: "100%" }}
                    >
                      <MenuItem value="">
                        <em>ทั้งหมด</em>
                      </MenuItem>
                      {uniqueGatewayIds.map((phase) => (
                        <MenuItem key={phase} value={phase}>
                          {phase}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <FormControl sx={{ m: 1 }} size="small">
                    <p>เสา {filteredData.length} เสา</p>
                  </FormControl>
                </Grid>
              </Grid>

              <CardContent>
                <Table stickyHeader aria-label="sticky table">
                <TableHead>
                      <TableRow>
                        <TableCell align="center">ลำดับ</TableCell>
                        <TableCell align="center">Date Time</TableCell>
                        <TableCell align="center">Node ID</TableCell>
                        <TableCell align="center">Operater</TableCell>
                        <TableCell align="center">Ip address</TableCell>
                        <TableCell align="center">Ccid</TableCell>
                        <TableCell align="center">Gps</TableCell>
                        <TableCell align="center">Rssi</TableCell>
                        <TableCell align="center">ReadSim</TableCell>
                        <TableCell align="center">Status</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {filteredData
                        ? filteredData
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
                                    {index + 1 + page * rowsPerPage} 
                                  </TableCell>
                                  <TableCell align="center">
                                    {formatDateTime(row.datetime,1)}
                                  </TableCell>
                                  <TableCell align="center">
                                    {row.Node_ID}
                                  </TableCell>
                                  <TableCell align="center">
                                    {row.operater}
                                  </TableCell>
                                  <TableCell align="center">
                                    {row.ipaddress}
                                  </TableCell>
                                  <TableCell align="center">
                                    {row.ccid}
                                  </TableCell>
                                  <TableCell align="center">
                                    {row.gps}
                                  </TableCell>
                                  <TableCell align="center">
                                    {row.rssi}
                                  </TableCell>
                                  <TableCell align="center">
                                    {row.ReadSim}
                                  </TableCell>
                              
                                  <TableCell
                                    align="center"
                                    style={{
                                      color:
                                        (new Date().getTime() -
                                          new Date(row.datetime).getTime()) /
                                          3600000 <
                                        24
                                          ? "green"
                                          : "red",
                                    }}
                                  >
                                    {(new Date().getTime() -
                                      new Date(row.datetime).getTime()) /
                                      3600000 <
                                    24
                                      ? "เชื่อมต่อ"
                                      : "ไม่เชื่อมต่อ"}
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
                count={filteredData.length}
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
