import React from "react"
import { useState } from "react"
import { useEffect } from "react"
import Paperbase from "@/component/layout"
import Typography from "@mui/material/Typography"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Link from "@mui/material/Link"
import Grid from "@mui/material/Grid"
import Card from "@mui/material/Card"
import SearchIcon from "@mui/icons-material/Search";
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
import Table from "@mui/material/Table"
import TableBody from "@mui/material/TableBody"
import TableCell from "@mui/material/TableCell"
import TableContainer from "@mui/material/TableContainer"
import TableHead from "@mui/material/TableHead"
import TablePagination from "@mui/material/TablePagination"
import TableRow from "@mui/material/TableRow"
import BatteryGauge from "react-battery-gauge"
import Checkbox from "@mui/material/Checkbox"
import Switch from "@mui/material/Switch"
import Dialog from "@mui/material/Dialog"
import DialogActions from "@mui/material/DialogActions"
import DialogContent from "@mui/material/DialogContent"
import DialogContentText from "@mui/material/DialogContentText"
import DialogTitle from "@mui/material/DialogTitle"
import { TextField } from "@mui/material"
import Paper from "@mui/material/Paper"
import { useRouter } from 'next/router';
import FormControl from "@mui/material/FormControl"
import InputLabel from "@mui/material/InputLabel"
import MenuItem from "@mui/material/MenuItem"
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import * as XLSX from "xlsx";
import "xlsx-color";
import {
  ListSubheader,
  TextField as MuiTextField,
  InputAdornment
} from "@mui/material";

interface LampData {
  ischecked: boolean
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
  device_id?: string | undefined
  devices_number?: string | undefined
  project_id?: string | undefined
  phase?: string | undefined
  Intelligent?: string | undefined
  company_name?: string | undefined  // Add this line
  contract?: string | undefined
}

interface ExportTableSplitFilesProps {
  data: LampData[];
}
interface Project {
  project_id: string | undefined
  project_name: string | undefined
  address: string | undefined
  contract: string | undefined
  gateway_id: string | undefined
  datetime?: string | undefined
  phase?: string | undefined;
  company_name?: string | undefined
}

const titlepage = { indexpage: "หน้าแรก", pagename: "จัดการเสาไฟ" }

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

export default function Index() {
  const router = useRouter();
  const { type, selectedPhase } = router.query;
  const session = useSession()
  const [value, setValue] = useState<number | string | Array<number | string>>(
    0
  )
  const [activetime, setactivetime] = useState<number | null>(0)
  const [minnute_time, setMinnuteTime] = useState<number | any>(0)
  const [lampData, setLampData] = useState<LampData[]>([])
  const [projectdata, setProjectData] = useState<Project[]>([])
  const [deleteId, setDeleteId] = useState<String | null>("")
  const [opens, setOpen] = React.useState(false)
  const [page, setPage] = React.useState(0)
  const [rowsPerPage, setRowsPerPage] = React.useState(10)
  const [check, setCheck] = useState(false)
  const processedProject: string[] = []
  const [phaseSelect, setPhaseSelect] = useState("");
  const [companySelect, setCompanySelect] = useState("");
  const [contractsSelect, setContractsSelect] = useState("");

  const [project, setProject] = React.useState<string>("")

  const [statusOpen, setStatusOpen] = React.useState<string>("")

  const [statusLink, setStatusLink] = React.useState<string>("")

  const handleSliderChange = (event: Event, newValue: number | number[]) => {
    setValue(newValue)
  }
  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null)

  // Add this with your other useState declarations
  const [contractSearchTerm, setContractSearchTerm] = useState<string>("");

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
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_KEY}/find_all_manage_lamp`
    )
    const json: LampData[] = await res.json()

    // First fetch the project data so we can use it to enrich the lamp data
    const res_project = await fetch(
      `${process.env.NEXT_PUBLIC_API_KEY}/project`
    )
    const json_project: Project[] = await res_project.json()
    setProjectData(json_project)

    // Create a lookup map for projects by project_id
    const projectMap = new Map<string | undefined, Project>();
    json_project.forEach(project => {
      if (project.project_id) {
        projectMap.set(project.project_id, project);
      }
    });

    let dataList: LampData[] = [];

    if (type) {
      if (type == "disconnect") {
        dataList = json.filter((row) => {
          const datetime = new Date(row.datetime ?? "").getTime();
          const isWithinTimeThreshold = (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 >= 1;
          const isPhaseMatched = selectedPhase ? row.phase == selectedPhase : true;

          return !datetime || isWithinTimeThreshold && isPhaseMatched;
        });
      }
      else if (type == "disconnect_lamp") {
        dataList = json.filter((row) => {
          const isWithinTimeThreshold = (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 > 168;
          const isPhaseMatched = selectedPhase ? row.phase == selectedPhase : true;
          // เปลี่ยนเป็นแสดงเฉพาะ Gateway ที่ offline
          const isGateway = (row.device_id && row.device_id.includes("Gateway")) ||
            (row.devices_number && row.devices_number.includes("Gateway"));

          return isWithinTimeThreshold && isPhaseMatched && !isGateway;
        });
      }
      else if (type == "disconnect_gateway") {
        dataList = json.filter((row) => {
          const isWithinTimeThreshold = (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 > 168;
          const isPhaseMatched = selectedPhase ? row.phase == selectedPhase : true;
          // เปลี่ยนเป็นแสดงเฉพาะตัวที่ offline แต่ไม่รวม Gateway
          const isGateway = (row.device_id && row.device_id.includes("Gateway")) ||
            (row.devices_number && row.devices_number.includes("Gateway"));

          return isWithinTimeThreshold && isPhaseMatched && isGateway;
        });
      }
      else if (type == "connect") {
        dataList = json.filter((row) => {
          const isWithinTimeThreshold = (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 < 1;
          const isPhaseMatched = selectedPhase ? row.phase == selectedPhase : true;

          return isWithinTimeThreshold && isPhaseMatched;
        });
      }
      else if (type == "connect-and-on") {
        dataList = json.filter((row) => {
          const isWithinTimeThreshold = (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 <= 168;
          const isLampOn = row.LampStatus === "ON";
          const isPhaseMatched = selectedPhase ? row.phase == selectedPhase : true;

          return isWithinTimeThreshold && isLampOn && isPhaseMatched;
        });
      }
      else if (type == "connect-and-off") {
        dataList = json.filter((row) => {
          const isWithinTimeThreshold = (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 <= 168;
          const isLampOff = row.LampStatus === "OFF";
          const isPhaseMatched = selectedPhase ? row.phase == selectedPhase : true;

          return isWithinTimeThreshold && isLampOff && isPhaseMatched;
        });
      } else if (type == "hour") {
        dataList = json.filter((row) => {
          const isWithinTimeThreshold = (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 > 1 && (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 < 23;
          const isPhaseMatched = selectedPhase ? row.phase == selectedPhase : true;

          return isWithinTimeThreshold && isPhaseMatched;
        });
      } else if (type == "day") {
        dataList = json.filter((row) => {
          const isWithinTimeThreshold = (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 > 24 && (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 < 168;
          const isPhaseMatched = selectedPhase ? row.phase == selectedPhase : true;

          return isWithinTimeThreshold && isPhaseMatched;
        });
      } else if (type == "gateway_online") {
        dataList = json.filter((row) => {
          const isWithinTimeThreshold = (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 < 1 && row.device_id?.toLowerCase().includes("gateway");
          const isPhaseMatched = selectedPhase ? row.phase == selectedPhase : true;

          return isWithinTimeThreshold && isPhaseMatched;
        });
      } else if (type == "gateway_hour") {
        dataList = json.filter((row) => {
          const isWithinTimeThreshold = (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 > 1 && (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 < 24 && row.device_id?.toLowerCase().includes("gateway");
          const isPhaseMatched = selectedPhase ? row.phase == selectedPhase : true;

          return isWithinTimeThreshold && isPhaseMatched;
        });
      } else if (type == "gateway_day") {
        dataList = json.filter((row) => {
          const isWithinTimeThreshold = (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 > 24 && (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 < 168 && row.device_id?.toLowerCase().includes("gateway");
          const isPhaseMatched = selectedPhase ? row.phase == selectedPhase : true;

          return isWithinTimeThreshold && isPhaseMatched;
        });
      } else if (type == "gateway_disconnect") {
        dataList = json.filter((row) => {
          const isWithinTimeThreshold = (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 > 168 && row.device_id?.toLowerCase().includes("gateway");
          const isPhaseMatched = selectedPhase ? row.phase == selectedPhase : true;

          return isWithinTimeThreshold && isPhaseMatched;
        });
      } else if (type == "lamp_online") {
        dataList = json.filter((row) => {
          const isWithinTimeThreshold = (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 < 1;
          const isPhaseMatched = selectedPhase ? row.phase == selectedPhase : true;

          return isWithinTimeThreshold && isPhaseMatched;
        });
      } 
    } else {
      dataList = json;
    }

    // Enhance the lamp data with company_name and contract from matching projects
    const enhancedDataList = dataList.map(lamp => {
      const matchingProject = projectMap.get(lamp.project_id);
      return {
        ...lamp,
        company_name: matchingProject?.company_name || null,
        contract: matchingProject?.contract || null
      };
    });

    let now = new Date().getTime();
    const convertOnToOff = enhancedDataList.map((row) => {
      let date = new Date(row.datetime ?? "");
      let status = row.LampStatus;
      let currentHour = new Date(now).getHours();
      if (row.LampStatus == "ON") {
        if (currentHour >= 6 && currentHour < 18) {
          status = "OFF";
        }
      }
      return { ...row, LampStatus: status };
    });

    const updatedJson = convertOnToOff.map((item) => ({
      ...item,
      ischecked: false,
    }));

    setLampData(updatedJson as LampData[]);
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
    let updateLampData = [...lampData]
    updateLampData[index].ischecked = !updateLampData[index].ischecked
    setLampData(updateLampData)
  }

  const handleselectall = () => {
    let updateDevice = [...lampData]
    let checked = updateDevice.find((item) => item.ischecked === true)
    if (checked) {
      setCheck(false)
      updateDevice.forEach((item) => {
        if (item.Node_ID !== null) {
          item.ischecked = false
        }
      })
    } else {
      setCheck(true)
      updateDevice.forEach((item) => {
        if (item.Node_ID !== null) {
          item.ischecked = true
        }
      })
    }
    setLampData(updateDevice)
  }

  const [slided, setSlided] = React.useState(false)
  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSlided(event.target.checked)
    event.target.checked ? setValue(100) : setValue(0)
    event.target.checked ? setMinnuteTime(30) : setMinnuteTime(0)
  }

  const handleClickOpen = (id: string) => {
    setOpen(true)
    setDeleteId(id)
  }
  const handleClose = () => {
    setAnchorEl(null)
    setOpen(false)
  }

  const handleLight = async () => {
    let data = filteredData.filter((item) => item.ischecked === true)

    data.forEach((item) => {
      item.Brightness = value as string
      item.LampStatus = slided ? "true" : "false"
      item.minnute_time = minnute_time as string
    })

    const res = await fetch(
      `${process.env.NEXT_PUBLIC_API_KEY}/mqtt/statemulti`,
      {
        method: "POST",
        body: JSON.stringify({ device: data }),
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Content-Type": "application/json",
        },
      }
    )

    if (res) {
      Swal.fire({
        title: "แก้ไขข้อมูลสำเร็จ!",
        text: "",
        icon: "success",
        html: `<p>Brightness: ${value}</p>
              <p>LampStatus: ${slided ? "true" : "false"}</p>
              <p>minnute_time: ${minnute_time}</p>`,
      })
      Router.push(`/manage_lamp`)
    } else {
      Swal.fire({
        title: "เกิดข้อผิดพลาด!",
        text: "ไม่สามารถดำเนินการได้!",
        icon: "error",
      })
    }
  }

  const [searchTerm, setSearchTerm] = useState("")

  const isPhaseDisabled = Boolean(companySelect); // Disable Phase when Company is selected
  const isCompanyDisabled = Boolean(contractsSelect); // Disable Company when Contract is selected
  const isContractsDisabled = false;

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value)
  }

  const filteredProjectsByCompany = companySelect
    ? projectdata.filter((row) => row.company_name === companySelect)
    : projectdata;

  // Filter projects by phase
  const filteredProjectsByPhase = phaseSelect
    ? projectdata.filter((row) => row.phase === phaseSelect)
    : projectdata;

  // Filter projects by both phase and company
  const filteredProjectsByPhaseAndCompany = companySelect
    ? filteredProjectsByPhase.filter((row) => row.company_name === companySelect)
    : filteredProjectsByPhase;

  const uniqueGatewayIds = Array.from(
    new Set(projectdata.map((row) => row.phase))
  ).sort((a: any, b: any) => a - b);

  const handleChangePhase = (event: SelectChangeEvent<string>): void => {
    setPhaseSelect(event.target.value);
    setCompanySelect(""); // Reset company when phase changes
    setContractsSelect(""); // Reset contract when phase changes
  };

  const uniqueCompanyIds = Array.from(
    new Set(filteredProjectsByPhase.map((row) => row.company_name))
  ).filter(Boolean).sort();

  // Handler for company selection
  const handleChangeCompany = (event: SelectChangeEvent<string>): void => {
    const selectedCompany = event.target.value;
    setCompanySelect(selectedCompany);
    setContractsSelect(""); // Reset contract when company changes
  };

  // Get unique contract numbers
  const uniqueContracts = Array.from(
    new Set(filteredProjectsByPhaseAndCompany.map((row) => row.contract))
  ).filter(Boolean).sort();

  // Handler for contract selection
  const handleChangeContracts = (event: SelectChangeEvent<string>): void => {
    setContractsSelect(event.target.value);
  };

  let filterPhase = lampData;

  // Apply phase filter if selected
  if (phaseSelect) {
    filterPhase = filterPhase.filter((item: LampData) => item.phase === phaseSelect);
  }

  // Apply company filter if selected (you'll need to add company_name to LampData interface)
  if (companySelect) {
    filterPhase = filterPhase.filter((item: LampData) => item.company_name === companySelect);
  }

  // Apply contract filter if selected
  if (contractsSelect) {
    filterPhase = filterPhase.filter((item: LampData) => item.contract === contractsSelect);
  }

  let filteredData: LampData[] = []

  filterPhase.forEach((item) => {
    const searchTermMatch =
      searchTerm === "" ||
      (item.project_id &&
        item.project_id.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.devices_number &&
        item.devices_number.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.project_name &&
        item.project_name.toLowerCase().includes(searchTerm.toLowerCase()))

    const projectMatch =
      project === "" ||
      (item.Node_ID &&
        item.Node_ID.toLowerCase().includes(project.toLowerCase()))

    const statusLinkMatch =
      statusLink === "" ||
      (item.LampStatus &&
        item.LampStatus.toLowerCase().includes(statusLink.toLowerCase()))

    const statusOpenMatch =
      statusOpen === "" ||
      (item.LampPower &&
        item.LampPower.toLowerCase().includes(statusOpen.toLowerCase()))

    const isMatched =
      searchTermMatch && projectMatch && statusLinkMatch && statusOpenMatch

    if (isMatched) {
      filteredData.push(item)
    }
  })

  const filteredDataWithoutEmptyRows = filteredData.filter(row => {
    const hasNoDemo = !row.devices_number || row.devices_number === "0";
    return !(hasNoDemo);
  });

  const clearFilter = () => {
    const c = ""
    setStatusOpen(c)
    setStatusLink(c)
    setProject(c)
    setPhaseSelect(c)  // Add this
    setCompanySelect(c)  // Add this
    setContractsSelect(c)  // Add this
  }

  const statusOn = {
    icon: {
      url: "/assets/img/light-on.png",
    },
  }

  const statusOff = {
    icon: {
      url: "/assets/img/light-off.png",
    },
  }

  const handleExportToExcel = () => {
    const phases = Array.from(new Set(filteredData.map((item) => item.phase)))
      .filter((phase) => phase !== undefined && phase !== "")
      .sort((a, b) => {
        if (typeof a === "number" && typeof b === "number") {
          return a - b;
        }
        if (typeof a === "string" && typeof b === "string") {
          return a.localeCompare(b);
        }
        return typeof a === "number" ? -1 : 1;
      });

    // Create a new workbook
    const wb = XLSX.utils.book_new();

    // Add a sheet for all filtered data
    const allDataToExport = filteredData.map((row, index) => ({
      "ลำดับ": index + 1,
      "หมายเลขโครงการ": row.project_id,
      "บริษัท": row.company_name || "ไม่มีข้อมูล",  // เพิ่มข้อมูลบริษัท
      "เลขที่สัญญา": row.contract || "ไม่มีข้อมูล",  // เพิ่มข้อมูลเลขที่สัญญา
      "หมายเลขเสา": row.devices_number,
      "สถานะการเชื่อมต่อ": (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 > 168 || row.datetime === null ? "ออฟไลน์" : "ออนไลน์",
      "สถานะ เปิด/ปิด": row.LampStatus,
      "แบตเตอรี่ (%)": row.BatterySOC || "ไม่มีข้อมูล",
      "อัตราการใช้ไฟ (W)":
        row.LampVoltage && row.LampCurrent
          ? (row.LampVoltage * row.LampCurrent).toFixed(2)
          : "ไม่มีข้อมูล",
      "Intelligent": row.Intelligent,
    }));

    const allDataSheet = XLSX.utils.json_to_sheet(allDataToExport);
    XLSX.utils.book_append_sheet(wb, allDataSheet, "ทั้งหมด");

    // Loop over each phase and create a sheet for it
    phases.forEach((phase) => {
      const phaseData = filteredData.filter((item) => item.phase === phase);
      const dataToExport = phaseData.map((row, index) => ({
        "ลำดับ": index + 1,
        "หมายเลขโครงการ": row.project_id,
        "บริษัท": row.company_name || "ไม่มีข้อมูล",  // เพิ่มข้อมูลบริษัท
        "เลขที่สัญญา": row.contract || "ไม่มีข้อมูล",  // เพิ่มข้อมูลเลขที่สัญญา
        "หมายเลขเสา": row.devices_number,
        "สถานะการเชื่อมต่อ": (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 > 168 || row.datetime === null ? "ออฟไลน์" : "ออนไลน์",
        "สถานะ เปิด/ปิด": row.LampStatus,
        "แบตเตอรี่ (%)": row.BatterySOC || "ไม่มีข้อมูล",
        "อัตราการใช้ไฟ (W)":
          row.LampVoltage && row.LampCurrent
            ? (row.LampVoltage * row.LampCurrent).toFixed(2)
            : "ไม่มีข้อมูล",
        "Intelligent": row.Intelligent,
      }));

      const ws = XLSX.utils.json_to_sheet(dataToExport);
      XLSX.utils.book_append_sheet(wb, ws, `Phase ${phase}`);
    });

    // Write the workbook to a file
    XLSX.writeFile(wb, "Solar Detail.xlsx");
  };

  // const handleExportToExcel = () => {
  //   // Group filtered data by phase
  //   // const phases = Array.from(new Set(filteredData.map((item) => item.phase))).filter(
  //   //   (phase) => phase !== undefined && phase !== "" // Ensure non-empty phases
  //   // );

  //   const phases = Array.from(
  //     new Set(filteredData.map((item) => item.phase))
  //   )
  //     .filter((phase)  => phase !== undefined && phase !== "")
  //     .sort((a, b) => {
  //       if (typeof a === "number" && typeof b === "number") {
  //         return a - b; 
  //       }
  //       if (typeof a === "string" && typeof b === "string") {
  //         return a.localeCompare(b); 
  //       }
  //       return typeof a === "number" ? -1 : 1;
  //     });

  //   // Create a new workbook
  //   const wb = XLSX.utils.book_new();
  //   // Loop over each phase and create a sheet for it
  //   phases.forEach((phase) => {
  //     const phaseData = filteredData.filter((item) => item.phase === phase);
  //     const dataToExport = phaseData.map((row, index) => ({
  //       "ลำดับ": index + 1,
  //       "หมายเลขโครงการ": row.project_id,
  //       "หมายเลขเสา": row.devices_number,
  //       "สถานะการเชื่อมต่อ": row.datetime ? "ออนไลน์" : "ออฟไลน์",
  //       "สถานะ เปิด/ปิด": row.LampStatus,
  //       "แบตเตอรี่ (%)": row.BatterySOC || "ไม่มีข้อมูล",
  //       "อัตราการใช้ไฟ (W)":
  //         row.LampVoltage && row.LampCurrent
  //           ? (row.LampVoltage * row.LampCurrent).toFixed(2)
  //           : "ไม่มีข้อมูล",
  //       "Intelligent": row.Intelligent,
  //     }));

  //     const ws = XLSX.utils.json_to_sheet(dataToExport);
  //     XLSX.utils.book_append_sheet(wb, ws, `Phase ${phase}`);
  //   });

  //   // Write the workbook to a file
  //   // XLSX.writeFile(wb, "Solar Detail.xlsx");
  // };

  return (
    <Paperbase>
      <Breadcrumbs aria-label="breadcrumb">
        <Link underline="hover" color="inherit" href="/">
          {titlepage.indexpage}
        </Link>
        <Typography color="text.primary">{titlepage.pagename}</Typography>
      </Breadcrumbs>
      <Paper sx={{ width: "100%" }}>
        <Card>
          <CardContent>
            <TableContainer>
              <Grid spacing={1} sx={{ marginTop: ".5rem" }}>
                <Grid item xl={6} sx={{ textAlign: "left" }}>
                  <FormControl sx={{ minWidth: 120, m: 1 }} size="small">
                    <TextField
                      placeholder="Search…"
                      inputProps={{ "aria-label": "search" }}
                      onChange={handleSearchChange}
                      size="small"
                    />
                  </FormControl>

                  <FormControl sx={{ minWidth: 140, m: 1 }} size="small">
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
                      value={phaseSelect}
                      onChange={handleChangePhase}
                      disabled={isPhaseDisabled}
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
                    <InputLabel
                      id="company-select-label"
                      sx={{
                        fontSize: { xs: "0.5rem", sm: "1rem" },
                        marginBottom: { xs: "4px", sm: "8px" },
                      }}
                    >
                      เลือก บริษัท
                    </InputLabel>
                    <Select
                      labelId="company-select-label"
                      id="company-select"
                      value={companySelect}
                      onChange={handleChangeCompany}
                      disabled={isCompanyDisabled}
                      label="เลือกบริษัท"
                      style={{ width: "100%" }}
                    >
                      <MenuItem value="">
                        <em>ทั้งหมด</em>
                      </MenuItem>
                      {uniqueCompanyIds.map((company_name) => (
                        <MenuItem key={company_name} value={company_name}>
                          {company_name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl sx={{ minWidth: 120, m: 1 }} size="small">
                    <InputLabel
                      id="demo-simple-select-autowidth-label"
                      sx={{
                        fontSize: { xs: "0.5rem", sm: "1rem" },
                        marginBottom: { xs: "4px", sm: "8px" },
                      }}
                    >
                      เลขที่สัญญา
                    </InputLabel>
                    <Select
                      labelId="demo-simple-select-standard-label"
                      id="demo-simple-select-standard"
                      value={contractsSelect}
                      onChange={handleChangeContracts}
                      disabled={isContractsDisabled}
                      label="เลือกเลขที่สัญญา"
                      style={{ width: "105%" }}
                      renderValue={(selected) => selected}
                    >
                      <ListSubheader>
                        <TextField
                          size="small"
                          placeholder="ค้นหาเลขที่สัญญา"
                          fullWidth
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <SearchIcon />
                              </InputAdornment>
                            ),
                          }}
                          onChange={(e) => setContractSearchTerm(e.target.value)}
                          onKeyDown={(e) => e.stopPropagation()}
                        />
                      </ListSubheader>
                      <MenuItem value="">
                        <em>ทั้งหมด</em>
                      </MenuItem>
                      {uniqueContracts
                        .filter((contract) =>
                          (contract ?? '').toLowerCase().includes(contractSearchTerm.toLowerCase())
                        )
                        .map((contract) => (
                          <MenuItem key={contract} value={contract}>
                            {contract}
                          </MenuItem>
                        ))}
                    </Select>
                  </FormControl>


                  <FormControl sx={{ minWidth: 120, m: 1 }} size="small">
                    จำนวน {filteredDataWithoutEmptyRows.length} เสา
                  </FormControl>
                  <FormControl sx={{ minWidth: 120, m: 1 }} size="small">
                    <Button
                      onClick={handleExportToExcel}
                      variant="contained"
                      startIcon={<FileDownloadIcon />}
                      color="success"
                    >
                      Excel
                    </Button>
                  </FormControl>
                  <FormControl sx={{ minWidth: 120, m: 1 }} size="small">
                  <Button
                       onClick={() => {
                        Router.push("manage_lamp/all_in_project")
                      }}
                      variant="contained"
                      // startIcon={<FileDownloadIcon />}
                      color="warning"
                    >
                      จัดการทั้งโครงการ
                    </Button>
                  </FormControl>
                </Grid>

              </Grid>

              <CardContent>
                <Table stickyHeader aria-label="sticky table">
                  <TableHead>
                    <TableRow>
                      <TableCell align="center">
                        <Checkbox
                          checked={check}
                          onChange={() => handleselectall()}
                        />
                      </TableCell>
                      <TableCell align="center">ลำดับ</TableCell>
                      <TableCell align="center">หมายเลขโครงการ</TableCell>
                      <TableCell align="center">เลขที่สัญญา</TableCell>
                      <TableCell align="center">หมายเลขเสา</TableCell>
                      <TableCell align="center">สถานะการเชื่อมต่อ</TableCell>
                      <TableCell align="center">สถานะ เปิด/ปิด</TableCell>
                      {/* <TableCell align="center">ระดับแรงดัน (V)</TableCell> */}
                      <TableCell align="center">แบตเตอรี่ (%)</TableCell>
                      <TableCell align="center">อัตราการใช้ไฟ (W)</TableCell>
                      <TableCell align="center">Intelligent</TableCell>
                      <TableCell align="center">เวลาที่เชื่อมต่อล่าสุด</TableCell>
                      <TableCell align="center">จัดการ</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredDataWithoutEmptyRows && filteredDataWithoutEmptyRows.length > 0
                      ? filteredDataWithoutEmptyRows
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
                              <TableCell align="center">
                                <Checkbox
                                  checked={row.ischecked}
                                  onChange={() => handlecheckboxchange(index)}
                                  disabled={row.Node_ID === null}
                                />
                              </TableCell>
                              <TableCell align="center">
                                {index + 1 + page * rowsPerPage}
                              </TableCell>
                              <TableCell align="center">
                                {row.project_id}
                              </TableCell>
                              {/* เพิ่มคอลัมน์เลขที่สัญญาตรงนี้ */}
                              <TableCell align="center">
                                {row.contract || "ไม่มีข้อมูล"}
                              </TableCell>
                              <TableCell align="center">
                                {row.devices_number}
                              </TableCell>
                              {/* คอลัมน์ที่เหลือยังคงเดิม */}
                              <TableCell align="center">
                                {row.datetime &&
                                  (new Date().getTime() -
                                    new Date(row.datetime).getTime()) /
                                  3600000 <
                                  168 ? (
                                  <img src="/assets/img/on.png" alt="" />
                                ) : (
                                  <img src="/assets/img/off.png" alt="" />
                                )}
                              </TableCell>
                              <TableCell align="center">
                                {row.LampStatus === "ON" ? (
                                  <img
                                    src="/assets/img/light-on.png"
                                    alt=""
                                  />
                                ) : row.LampStatus === "OFF" ? (
                                  <img
                                    src="/assets/img/light-off.png"
                                    alt=""
                                  />
                                ) : (
                                  "ไม่มีข้อมูล"
                                )}
                              </TableCell>
                              {/* <TableCell align="center">
                                  {row.BatteryVolt !== null
                                    ? row.BatteryVolt
                                    : "ไม่มีข้อมูล"}
                                </TableCell> */}
                              <TableCell align="center">
                                {row.BatterySOC !== null ? (
                                  <BatteryGauge
                                    value={row.BatterySOC}
                                    height={40}
                                    style={{ width: "9rem" }}
                                  />
                                ) : (
                                  "ไม่มีข้อมูล"
                                )}
                              </TableCell>
                              <TableCell align="center">
                                {
                                  row.LampVoltage !== null &&
                                    row.LampCurrent !== null
                                    ? Number(
                                      (
                                        row.LampVoltage * row.LampCurrent
                                      ).toFixed(2)
                                    )
                                    : "ไม่มีข้อมูล"
                                }
                              </TableCell>
                              <TableCell align="center">
                                {row.Intelligent}
                              </TableCell>
                              <TableCell align="center">
                                {row.datetime || "ไม่มีข้อมูล"}
                              </TableCell>
                              <TableCell align="center">
                                <Button
                                  style={{
                                    margin: "2px",
                                  }}
                                  onClick={() => {
                                    Router.push(`manage_lamp/${row.lamp_id}`)
                                  }}
                                  variant="contained"
                                  color="warning"
                                  disabled={row.Node_ID === null}
                                >
                                  จัดการ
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
                                    {/* <Button onClick={ondelete} autoFocus>
                                          ตกลง
                                        </Button> */}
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
            </TableContainer>
            <TablePagination
              rowsPerPageOptions={[10, 25, 100]}
              component="div"
              count={filteredDataWithoutEmptyRows.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </CardContent>
        </Card>
        <Grid item xl={3} sx={{ textAlign: "center" }}>
          <Card>
            <CardContent>
              <Typography
                sx={{ fontSize: 20 }}
                color="text.secondary"
                gutterBottom
              >
                จัดการเสาไฟ
              </Typography>
              <hr color="#ddd" />
              <Grid container marginTop={2}>
                <Grid item xs={12}>
                  <Grid container marginTop={2}>
                    <Grid item xs={1}></Grid>
                    <Grid item xs={10}>
                      <label>ปิด / เปิด</label>
                      <div>
                        <Switch
                          checked={slided}
                          onChange={handleChange}
                          inputProps={{ "aria-label": "controlled" }}
                        />
                      </div>
                      <hr color="#ddd" />
                    </Grid>
                    <Grid item xs={1}></Grid>
                  </Grid>
                </Grid>
                <Grid item xs={12}>
                  <Grid container marginTop={2}>
                    <Grid item xs={2}></Grid>
                    <Grid item xs={8}>
                      <label>ระดับความสว่าง</label>
                      <div>
                        <Slider
                          value={typeof value === "number" ? value : 0}
                          onChange={handleSliderChange}
                          aria-labelledby="input-slider"
                        />
                      </div>
                    </Grid>
                  </Grid>
                  <Grid item xs={12}>
                    <label>{value} %</label>
                  </Grid>
                  <Grid item xs={12}>
                    <label style={{ textAlign: "left" }}>Minnute Time</label>
                    <TextField
                      style={{ marginTop: ".5rem" }}
                      margin="normal"
                      fullWidth
                      value={minnute_time.toString()}
                      required
                      id=""
                      label=""
                      name=""
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        setMinnuteTime(e.target.value)
                      }}
                    />
                  </Grid>
                </Grid>

                <Grid item xs={12}>
                  <Button variant="outlined" onClick={handleLight}>
                    ตกลง
                  </Button>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Paper>
    </Paperbase>
  )
}
