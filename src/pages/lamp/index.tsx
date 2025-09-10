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
import Select, { SelectChangeEvent } from "@mui/material/Select"
import AddIcon from "@mui/icons-material/Add"
import Table from "@mui/material/Table"
import TableBody from "@mui/material/TableBody"
import TableCell from "@mui/material/TableCell"
import TableContainer from "@mui/material/TableContainer"
import TableHead from "@mui/material/TableHead"
import TablePagination from "@mui/material/TablePagination"
import TableRow from "@mui/material/TableRow"
import Checkbox from "@mui/material/Checkbox"
import SearchIcon from "@mui/icons-material/Search"
import InputBase from "@mui/material/InputBase"
import Dialog from "@mui/material/Dialog"
import DialogActions from "@mui/material/DialogActions"
import DialogContent from "@mui/material/DialogContent"
import DialogContentText from "@mui/material/DialogContentText"
import DialogTitle from "@mui/material/DialogTitle"
import Popover from "@mui/material/Popover"
import InputLabel from "@mui/material/InputLabel"
import MenuItem from "@mui/material/MenuItem"
import FormControl from "@mui/material/FormControl"
import Paper from "@mui/material/Paper"
import { useRouter } from 'next/router';
import { TextField } from "@mui/material"
import PlaylistAddIcon from '@mui/icons-material/PlaylistAdd';
import EditNoteIcon from '@mui/icons-material/EditNote';

interface Device {
  ischecked: boolean
  uuid?: string | undefined
  project_id?: string | undefined
  device_id?: string | undefined
  device_topic?: string | undefined
  device_type_id?: string | undefined
  device_district?: string | undefined
  device_lat?: string | undefined
  device_lng?: string | undefined
  device_brightness?: string
  device_status?: boolean
  power_status?: boolean
  phase?: string | undefined;
}

interface Project {
  project_id: string | undefined
  project_name: string | undefined
  address: string | undefined
  contract: string | undefined
  gateway_id: string | undefined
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

const titlepage = { indexpage: "หน้าแรก", pagename: "ข้อมูลเสาไฟ" }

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
  const router = useRouter();
  const type = router.query.type;
  const session = useSession()
  const session_role_id = session?.data?.user?.role_id;
  const [value, setValue] = useState<number | string | Array<number | string>>(
    0
  )
  const [activetime, setactivetime] = useState<number | null>(0)
  const [devices, setDevice] = useState<Device[]>([])
  const [projectdata, setProjectData] = useState<Project[]>([])
  const [deleteId, setDeleteId] = useState<String | null>("")
  const [opens, setOpen] = React.useState(false)
  const [page, setPage] = React.useState(0)
  const [rowsPerPage, setRowsPerPage] = React.useState(10)
  const [check, setCheck] = useState(false)
  const processedProject: string[] = []

  const [project, setProject] = React.useState<string>("")
  const handleChangeProject = (event: SelectChangeEvent) => {
    setProject(event.target.value as string)
  }

  const [statusOpen, setStatusOpen] = React.useState<string>("")
  const handleChangeStatusOpen = (event: SelectChangeEvent) => {
    setStatusOpen(event.target.value as string)
  }

  const [statusLink, setStatusLink] = React.useState<string>("")
  const handleChangeStatusLink = (event: SelectChangeEvent) => {
    setStatusLink(event.target.value as string)
  }

  const handleSliderChange = (event: Event, newValue: number | number[]) => {
    setValue(newValue)
  }
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value === "" ? "" : Number(event.target.value))
  }
  const handleActivetime = (event: React.ChangeEvent<HTMLInputElement>) => {
    setactivetime(Number(event.target.value))
  }
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null)

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>): void => {
    setAnchorEl(event.currentTarget)
  }
  const [phaseSelect, setPhaseSelect] = useState("");

  const open: boolean = Boolean(anchorEl)
  const id: string | undefined = open ? "simple-popover" : undefined

  const submitmqtt = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/mqtt`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        device: "device1",
        activatetime: activetime,
        lightlevel: value,
      }),
    })
    if (res.status > 400) {
      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Something went wrong!",
      })
    } else {
      Swal.fire({
        icon: "success",
        title: "บันทึกข้อมูล",
        showConfirmButton: false,
        timer: 1500,
      })
    }
  }

  const fetchdetail = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/device`)
    const res_project = await fetch(
      `${process.env.NEXT_PUBLIC_API_KEY}/project`
    )
    const json: Device[] = await res.json()
    const json_project: Project[] = await res_project.json()

    const updatedJson = json.map((item) => ({
      ...item,
      ischecked: false,
    }))
    setProjectData(json_project)
    setDevice(updatedJson)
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

  const handlecheckboxchange = (index: number) => {
    let updateDevice = [...filteredData]
    updateDevice[index].ischecked = !updateDevice[index].ischecked
    setDevice(updateDevice)
  }

  const handleselectall = () => {
    let updateDevice = [...filteredData]
    let checked = updateDevice.find((item) => item.ischecked == true)
    if (checked) {
      setCheck(false)
      updateDevice.forEach((item) => (item.ischecked = false))
    } else {
      setCheck(true)
      updateDevice.forEach((item) => {
        item.ischecked = true
      })
    }

    setDevice(updateDevice)
  }

  const [slided, setSlided] = React.useState(false)
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSlided(event.target.checked)
  }

  const handleClickOpen = (id: string) => {
    setOpen(true)
    setDeleteId(id)
  }
  const handleClose = () => {
    setAnchorEl(null)
    setOpen(false)
  }
  const ondelete = async () => {
    setOpen(false)
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_KEY}/device/${deleteId}`,
      {
        method: "DELETE",
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Content-Type": "application/json",
        },
      }
    )
    if (res) {
      Swal.fire({ title: "ลบข้อมูลสำเร็จ !", text: "", icon: "success" })
      fetchdetail()
      // window.location.href = "/users";
    } else {
      Swal.fire({
        title: "เกิดข้อผิดพลาด !",
        text: "ไม่สามารถดำเนินการได้ !",
        icon: "error",
      })
    }
  }
  const handleLight = async () => {
    let data = devices.filter((item) => item.ischecked == true)
    data.forEach((item) => {
      item.device_brightness = value as string
      item.device_status = slided
    })
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_KEY}/device/updateDeviceStatus`,
      {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Content-Type": "application/json",
        },
      }
    )
  }

  const [searchTerm, setSearchTerm] = useState("")
  const handleChangePhase = (event: SelectChangeEvent<string>): void => {
    setPhaseSelect(event.target.value);
  };
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value)
  }
  // กรองข้อมูลตามเงื่อนไขการค้นหา
  let filterPhase = devices && phaseSelect
    ? devices.filter((item: Device) => {
        return item.phase == phaseSelect;
      })
    : devices;
    let filteredData: Device[] = filterPhase && Array.isArray(filterPhase) ? filterPhase.filter((item: Device) => {
      const searchTermMatch: boolean =
          (!!item.project_id &&
              item.project_id.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (!!item.device_id &&
              item.device_id.toLowerCase().includes(searchTerm.toLowerCase()))
  
      const projectMatch: boolean =
          project === "" ||
          (!!item.project_id &&
              item.project_id.toLowerCase().includes(project.toLowerCase()))
  
      let statusLinkString = new Boolean(statusLink).toString()
      let device_statusString = Boolean(item.device_status).toString()
      const statusLinkMatch: boolean =
          statusLink === "" ||
          (!!device_statusString &&
              device_statusString
              .toLowerCase()
              .includes(statusLinkString.toLowerCase()))
  
      let statusOpenString = new Boolean(statusOpen).toString()
      let power_statusString = Boolean(item.power_status).toString()
      const statusOpenMatch: boolean =
          statusOpen === "" ||
          (!!power_statusString &&
              power_statusString
              .toLowerCase()
              .includes(statusOpenString.toLowerCase()))
  
      return searchTermMatch && projectMatch && statusLinkMatch && statusOpenMatch
  }) : [];
  
  const clearFilter = () => {
    const c = ""
    setStatusOpen(c)
    setStatusLink(c)
    setProject(c)
  }
  const uniqueGatewayIds = Array.from(
    new Set(projectdata.map((row) => row.phase))
  ).sort((a: any, b: any) => a - b);
  const titlepage = { indexpage: "หน้าแรก", pagename: "ข้อมูลเสาไฟ" }

  return (
    <Paperbase>
      <Grid container alignItems="center" justifyContent="space-between">
        <Grid item>
          <Breadcrumbs aria-label="breadcrumb">
            <Link underline="hover" color="inherit" href="/">
              {titlepage.indexpage}
            </Link>
            <Typography color="text.primary">{titlepage.pagename}</Typography>
          </Breadcrumbs>
        </Grid>
       
      </Grid>
      <Paper sx={{ width: "100%" }}>
        <Card>
          <CardContent>
            <TableContainer>
              <Grid container spacing={1} sx={{ marginTop: ".5rem" }}>
              <Grid item xl={6} sx={{ textAlign: "left" }}>
              <FormControl sx={{ minWidth: 120,m:1 }} size="small">
                    <TextField
                      placeholder="Search…"
                      inputProps={{ "aria-label": "search" }}
                      onChange={handleSearchChange}
                      size="small"
                    />
                  </FormControl>
                  <FormControl sx={{ minWidth: 120 ,m:1}} size="small">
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
                  <FormControl sx={{ minWidth: 120, m: 1 }} size="small">
                   จำนวน {filteredData.length} เสา
                  </FormControl>
              </Grid>
                      
                <Grid item xl={6} sx={{ textAlign: "right" }}>
                <Button
                    sx={{ minWidth: "", marginBottom: 2, marginLeft: 1 }}
                    size="small"
                    variant="contained"
                    color="warning"
                    onClick={() => {
                      Router.push("lamp/multi_update")
                    }}
                  >
                    <EditNoteIcon></EditNoteIcon>
                    แก้ไขทั้งโครงการ
                  </Button>
                <Button
                    sx={{ minWidth: "", marginBottom: 2, marginLeft: 1 }}
                    size="small"
                    variant="contained"
                    color="secondary"
                    onClick={() => {
                      Router.push("lamp/multi_create")
                    }}
                  >
                    <PlaylistAddIcon></PlaylistAddIcon>
                    เพิ่มเสาไฟหลายต้น
                  </Button>
                  <Button
                    sx={{ minWidth: "", marginBottom: 2, marginLeft: 1 }}
                    size="small"
                    variant="contained"
                    onClick={() => {
                      Router.push("lamp/create")
                    }}
                  >
                    <AddIcon></AddIcon>
                    เพิ่มเสาไฟต้นเดียว
                  </Button>
                </Grid>
              </Grid>

              <CardContent>
                <Table stickyHeader aria-label="sticky table">
                  <TableHead>
                    <TableRow>
                      {/* <TableCell align="center">
                        <Checkbox
                          checked={check}
                          onChange={() => handleselectall()}
                        />
                      </TableCell> */}
                      <TableCell align="center">ลำดับ</TableCell>
                      <TableCell align="center">หมายเลขโครงการ</TableCell>
                      <TableCell align="center">หมายเลขเสาไฟ</TableCell>
                      <TableCell align="center">ละติจูด</TableCell>
                      <TableCell align="center">ลองจิจูด</TableCell>
                      <TableCell align="center">จัดการ</TableCell>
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
                                tabIndex={0}
                                key={index}
                              >
                                {/* <TableCell align="center">
                                  <Checkbox
                                    checked={row.ischecked}
                                    onChange={() => handlecheckboxchange(index)}
                                  />
                                </TableCell> */}
                                  <TableCell align="center">
                                  {index + 1 + page * rowsPerPage} 
                                </TableCell>
                                {/* <TableCell align="center">
                                    <BatteryGauge value={40} height={10} />
                                  </TableCell> */}
                                <TableCell align="center">
                                  {row.project_id}
                                </TableCell>
                                <TableCell align="center">
                                  {row.device_id}
                                </TableCell>
                                <TableCell align="center">
                                  {row.device_lat}
                                </TableCell>
                                <TableCell align="center">
                                  {row.device_lng}
                                </TableCell>

                                <TableCell align="center">
                                  <Button
                                    style={{
                                      margin: "2px",
                                    }}
                                    onClick={() => {
                                      Router.push(`lamp/${row.uuid}`)
                                    }}
                                    variant="contained"
                                    color="warning"
                                  >
                                    จัดการ
                                  </Button>
                                  <Button
                                    variant="contained"
                                    color="error"
                                    onClick={(e) =>
                                      handleClickOpen(row.uuid || "")
                                    }
                                    disabled={Number(session_role_id) !== 1}
                                  >
                                    ลบ
                                  </Button>
                                  <Dialog
                                    open={opens}
                                    onClose={handleClose}
                                    aria-labelledby="alert-dialog-title"
                                    aria-describedby="alert-dialog-description"
                                  >
                                    <DialogTitle id="alert-dialog-title">
                                      {"ลบข้อมูล"}
                                    </DialogTitle>
                                    <DialogContent>
                                      <DialogContentText id="alert-dialog-description">
                                        คุณต้องการที่จะลบข้อมูลหรือไม่
                                        ถ้าใช่กดตกลง
                                        เมื่อลบแล้วข้อมูลจะไม่สามารถกู้คืนได้.
                                      </DialogContentText>
                                    </DialogContent>
                                    <DialogActions>
                                      <Button onClick={handleClose}>
                                        ยกเลิก
                                      </Button>
                                      <Button onClick={ondelete} autoFocus>
                                        ตกลง
                                      </Button>
                                    </DialogActions>
                                  </Dialog>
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
        <Popover
          id={id}
          open={open}
          anchorEl={anchorEl}
          onClose={handleClose}
          anchorOrigin={{
            vertical: "bottom",
            horizontal: "left",
          }}
        >
          <Typography sx={{ p: 2 }}>
            <Box sx={{ flexGrow: 1 }}>
              <Grid container spacing={0} mt={1}>
                <Grid item xs={12} sm={6} md={4} lg={12}>
                  <InputLabel id="demo-simple-select-standard-label">
                    หมายเลขโครงการ
                  </InputLabel>
                  <Select
                    labelId="demo-simple-select-standard-label"
                    id="demo-simple-select-standard"
                    value={project}
                    onChange={handleChangeProject}
                    label="หมายเลขโครงการ"
                    style={{ width: "100%" }}
                  >
                    {projectdata
                      .filter(
                        (row) =>
                          row.project_id &&
                          !processedProject.includes(row.project_id)
                      )
                      .map((row) => {
                        if (row.project_id !== undefined) {
                          processedProject.push(row.project_id)
                        }

                        return (
                          <MenuItem key={row.project_id} value={row.project_id}>
                            {row.project_id}
                          </MenuItem>
                        )
                      })}
                  </Select>
                </Grid>
              </Grid>
              <Grid container spacing={0} ml={1} mt={1}>
                <Grid item xs={12} sm={6} md={4} lg={12}>
                  <Button
                    type="submit"
                    variant="contained"
                    sx={{ marginTop: 2, marginRight: "auto" }}
                    onClick={clearFilter}
                  >
                    Clear Filter
                  </Button>
                </Grid>
              </Grid>
            </Box>
          </Typography>
        </Popover>
      </Paper>
    </Paperbase>
  )
}
