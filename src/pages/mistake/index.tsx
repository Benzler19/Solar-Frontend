import React, { cloneElement } from "react";
import { useState, useEffect, ChangeEvent } from "react";
import Paperbase from "@/component/layout";
import Router from "next/router";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import { styled, alpha } from "@mui/material/styles";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import FirstPageIcon from "@mui/icons-material/FirstPage";
import KeyboardArrowLeft from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRight from "@mui/icons-material/KeyboardArrowRight";
import LastPageIcon from "@mui/icons-material/LastPage";
import TableHead from "@mui/material/TableHead";
import InputBase from "@mui/material/InputBase";
import Grid from "@mui/material/Grid";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import InputLabel from "@mui/material/InputLabel";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Select from "@mui/material/Select";
import { SelectChangeEvent } from "@mui/material/Select";
import { useSession } from "next-auth/react";
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import SearchIcon from "@mui/icons-material/Search";
import FileUploadIcon from "@mui/icons-material/FileUpload";
import * as XLSX from "xlsx";
import { problemEnum, statusEnum } from "@/component/enum/enum";
import { DemoContainer } from "@mui/x-date-pickers/internals/demo";
import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import dayjs, { Dayjs } from 'dayjs';
interface LampData {
  ischecked: boolean;
  id?: string | undefined;
  Node_ID?: string | undefined;
  Dev_ID?: string | undefined;
  BatteryTemp?: number | any;
  LampVoltage?: number | any;
  LampCurrent?: number | any;
  LampPower?: number | any;
  LampStatus?: string | undefined;
  Brightness?: string | undefined;
  BatterySOC?: number | any;
  BatteryVolt?: string | undefined;
  minnute_time?: number | any;
  datetime?: string | any;
  address?: string | undefined;
  company_name?: string | undefined;
  phase?: string | undefined;
  device_id?: string | undefined;
  project_id?: string | undefined;
  company_id?: number | undefined;
  problem?: number | undefined;
  status?: number | undefined;
  description?: string | undefined;
  datetime_sub?: string | undefined;
  update_by?: string | undefined;
}

interface Project {
  project_id: string | undefined;
  project_name: string | undefined;
  address: string | undefined;
  contract: string | undefined;
  gateway_id: string | undefined;
  phase?: string | undefined;
}

export default function Index() {
  const session = useSession();
  const username = session?.data?.user?.username ?? "";
  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [lampData, setLampData] = useState<LampData[]>([]);
  const [dataFilter, setDataFilter] = useState<LampData[]>([]);
  const processedProjectNumbers: string[] = [];
  const processedLamps: string[] = [];
  const [projectdata, setProjectData] = useState<Project[]>([]);
  const [company, setCompany] = useState<any[]>([]);
  const [dataSelect, setDataSelect] = useState({
    phase: "",
    owner: "",
    problem: "",
    status_problem: "",
    search_start: "",
    search_end: "",
    status: "",
  });

  const fetchdetail = async () => {
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/issue_all`);
      const json = await res.json();
      setLampData(json);
      setDataFilter(json);
      const currentDateTime = new Date();
      const updatedJsonWithIsChecked = json
        .map((item: LampData) => {
          if (item.datetime) {
            const itemDateTime = new Date(item.datetime);
            const timeDifference =
              currentDateTime.getTime() - itemDateTime.getTime();
            const hourDifference = timeDifference / (1000 * 60 * 60);

            return {
              ...item,
              ischecked: false,
              hourDifference: hourDifference,
            };
          }

          return null;
        })
        .filter(
          (item: any) =>
            (item && item.hourDifference > 24) ||
            (item.LampStatus == "ON" && item.LampCurrent <= 0)
        ) // กรองเอาเฉพาะข้อมูลที่มี hourDifference มากกว่า 4
        .filter((item: any) => item !== null); // กรองออกค่าที่เป็น null
      // .filter((item: any) => item && item.LampCurrent <= 0);

      const sortedJson = updatedJsonWithIsChecked.sort((a: any, b: any) => {
        const aDateTime = new Date(a.datetime);
        const bDateTime = new Date(b.datetime);
        return bDateTime.getTime() - aDateTime.getTime();
      });
      // setDataFilter(sortedJson)
      // setLampData(sortedJson);

      const res_project = await fetch(
        `${process.env.NEXT_PUBLIC_API_KEY}/project`
      );
      const json_project: Project[] = await res_project.json();
      setProjectData(json_project);

      const res_company = await fetch(
        `${process.env.NEXT_PUBLIC_API_KEY}/company`
      );
      const json_company = await res_company.json();
      let filter_company = json_company.filter((row: any) => {
        return row.type == "b";
      });
      setCompany(filter_company);
    } catch (error) {
      console.error(error);
    }
  };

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
  }));
  interface Data {
    name: string;
    code: string;
    population: number;
    size: number;
    density: number;
  }
  function createData(
    name: string,
    code: string,
    population: number,
    size: number
  ): Data {
    const density = population / size;
    return { name, code, population, size, density };
  }
  const exportExcel = async () => {
    const data = [
      [
        "ลำดับ",
        "เลขที่โครงการ",
        "หมายเลขเสาไฟ",
        "ปัญหา",
        "Phase",
        "บริษัทเจ้าของโคมไฟ",
        "สถานที่",
        "วันที่พบปัญหา",
        "สถานะ",
        "รายละเอียด",
      ],
    ];

    dataFilter.forEach((item, idx) => {
      const row: any = [
        idx + 1,
        item.Node_ID,
        item.device_id,
        item.problem,
        item.phase,
        (() => {
          let nameCompany = "";
          company.forEach((e) => {
            if (item.company_id == e.id) {
              nameCompany = e.company_name;
            }
          });
          return nameCompany;
        })(),
        item.address,
        item.datetime,
        (() => {
          let nameProgram = "";
          statusEnum.forEach((e) => {
            if (item.status == e.id) {
              nameProgram = e.name;
            }
          });
          return nameProgram;
        })(),
        item.description,
      ];
      data.push(row);
    });

    const ws = XLSX.utils.aoa_to_sheet(data);

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
    XLSX.writeFile(wb, "แจ้งเตือนความผิดพลาด.xlsx");
  };

  useEffect(() => {
    if (session.status === "unauthenticated") {
      Router.replace("/login");
    }
    fetchdetail();
  }, [session.status]);

  const titlepage = { indexpage: "หน้าแรก", pagename: "แจ้งแตือนความผิดพลาด" };

  const emptyRows: number =
    page > 0 ? Math.max(0, (1 + page) * rowsPerPage - lampData.length) : 0;

  const handleChangePage = (
    event: React.MouseEvent<HTMLButtonElement, MouseEvent> | null,
    newPage: number
  ): void => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const [searchTerm, setSearchTerm] = useState<string>("");

  const handleSearchChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ): void => {
    setSearchTerm(event.target.value);
  };

  const uniqueGatewayIds = Array.from(
    new Set(projectdata.map((row) => row.phase))
  ).sort((a: any, b: any) => a - b);

  const searchData = (): void => {
    let dataSearch = lampData;
    if (dataSelect.phase)
      dataSearch = dataSearch.filter((row) => row.phase == dataSelect.phase);
    if (dataSelect.owner)
      dataSearch = dataSearch.filter(
        (row) => row.company_id == Number(dataSelect.owner)
      );
    if (dataSelect.status)
      dataSearch = dataSearch.filter(
        (row) => row.status == Number(dataSelect.status)
      );
    if (dataSelect.problem)
      dataSearch = dataSearch.filter(
        (row) => row.problem == Number(dataSelect.problem)
      );
    if (dataSelect.search_start) {
      const startSearchDate = new Date(dataSelect.search_start).getTime();
      dataSearch = dataSearch.filter(
        (row) => new Date(row.datetime).getTime() >= startSearchDate
      );
    }
    if (dataSelect.search_end) {
      const endSearchDate = new Date(dataSelect.search_end).getTime();
      dataSearch = dataSearch.filter(
        (row) => new Date(row.datetime).getTime() <= endSearchDate
      );
    }
    setDataFilter(dataSearch);
  };

  const handleStatusChange = async (event: any, row: any) => {
    const newValue = event.target.value;
    row.status = newValue;
    row.datetime_sub = newValue == 1 ? "" : new Date();
    const updatedDataFilter: LampData[] = dataFilter.map((dataRow) => {

      if (dataRow.id === row.id) {
        return {
          ...dataRow,
          status: newValue,
          datetime_sub: newValue == 1 ? "" : new Date().toISOString(),
        };
      }
      return dataRow;
    });
    
    setDataFilter(updatedDataFilter);
    row.update_by = newValue == 1 ? "" : username;
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/issue`, {
      method: "PUT",
      body: JSON.stringify(row),
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/json",
      },
    });
  };

  const handleDataTableChange = (newValue: any, row: any) => {
    const updatedDataFilter = dataFilter.map((dataRow) => {
      if (dataRow.id === row.id) {
        return { ...dataRow, description: newValue };
      }
      return dataRow;
    });
    setDataFilter(updatedDataFilter);
  };

  const handleDataTableBlur = async (newValue: any, row: any) => {
    row.description = newValue;
    // row.update_by = username;
    // row.datetime_sub = new Date()
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/issue`, {
      method: "PUT",
      body: JSON.stringify(row),
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/json",
      },
    });
  };

  const formatDateTime = (dateTimeString: any, type: any) => {
    if (type == 1) {
      const dateTime = new Date(dateTimeString);
      const day = String(dateTime.getDate()).padStart(2, "0");
      const month = String(dateTime.getMonth() + 1).padStart(2, "0");
      const year = dateTime.getFullYear();
      const hours = String(dateTime.getHours()).padStart(2, "0");
      const minutes = String(dateTime.getMinutes()).padStart(2, "0");
      return `${day}/${month}/${year} ${hours}:${minutes}`;
    } else if (type == 2) {
      const dateTime = new Date(dateTimeString);
      const day = dateTime.getDate();
      const month = dateTime.getMonth() + 1;
      const year = dateTime.getFullYear();
      return `${day}/${month}/${year}`;
    }
  };

  const formatDateForDisplay = (dateString: any) => {
    if (!dateString) return "";
    const [year, month, day] = dateString.split("-");
    return `${day}/${month}/${year}`;
  };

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
              ค้นหาปัญหาเสาไฟ
              <Grid container sx={{ marginTop: ".5rem" }}>
                <Grid
                  item
                  xs={9}
                  md={9}
                  xl={9}
                  sm={9}
                  sx={{ textAlign: "left" }}
                >
                  <FormControl sx={{ m: 1, minWidth: 120 }}>
                    <label>phase</label>
                    <Select
                      labelId="demo-simple-select-standard-label"
                      id="demo-simple-select-standard"
                      onChange={(e) =>
                        setDataSelect({ ...dataSelect, phase: e.target.value })
                      }
                      label="เลือกเฟส"
                      style={{ width: "100%" }}
                      value={dataSelect?.phase}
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

                  <FormControl sx={{ m: 1, minWidth: 120, maxWidth: 140 }}>
                    <label>บริษัทเจ้าของโคมไฟ</label>
                    <Select
                      labelId="demo-simple-select-standard-label"
                      id="demo-simple-select-standard"
                      onChange={(e) =>
                        setDataSelect({ ...dataSelect, owner: e.target.value })
                      }
                      label="เลือกเฟส"
                      style={{ width: "100%" }}
                      value={dataSelect?.owner}
                    >
                      <MenuItem value="">
                        <em>ทั้งหมด</em>
                      </MenuItem>
                      {company.map((row) => (
                        <MenuItem key={row.id} value={row.id}>
                          {row.company_name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl sx={{ m: 1, minWidth: 120, maxWidth: 120 }}>
                    <label>ปัญหา</label>
                    <Select
                      labelId="demo-simple-select-standard-label"
                      id="demo-simple-select-standard"
                      onChange={(e) =>
                        setDataSelect({
                          ...dataSelect,
                          problem: e.target.value,
                        })
                      }
                      value={dataSelect?.problem}
                      label="เลือกเฟส"
                      style={{ width: "100%" }}
                    >
                      <MenuItem value="">
                        <em>ทั้งหมด</em>
                      </MenuItem>
                      {problemEnum.map((row) => (
                        <MenuItem key={row.id} value={row.id}>
                          {row.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl sx={{ m: 1 }}>
                    <label>สถานะ ปัญหา</label>
                    <Select
                      labelId="demo-simple-select-standard-label"
                      id="demo-simple-select-standard"
                      onChange={(e) =>
                        setDataSelect({
                          ...dataSelect,
                          status: e.target.value,
                        })
                      }
                      value={dataSelect?.status}
                      label="เลือกเฟส"
                      style={{ width: "100%" }}
                    >
                      <MenuItem value="">
                        <em>ทั้งหมด</em>
                      </MenuItem>
                      {statusEnum.map((row) => (
                        <MenuItem key={row.id} value={row.id}>
                          {row.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl sx={{ m: 1, width: "9rem" }} size="small">
                    <label>วันที่เริ่มต้นการค้นหา</label>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker
                        // label="DD/MM/YYYY"
                        name="startDate"
                        format="DD/MM/YYYY"
                        sx={{
                          mt: 0,
                          "& .MuiInputBase-root": { fontSize: "0.875rem" },
                        }}
                        onChange={(date:any) =>
                          setDataSelect({
                            ...dataSelect,
                            search_start: date.format("YYYY/MM/DD"),
                          })
                        }
                      />
                    </LocalizationProvider>
                  </FormControl>

                  <FormControl sx={{ m: 1, width: "9rem" }} size="small">
                    <label>วันที่สิ้นสุดการค้นหา</label>
                    <LocalizationProvider dateAdapter={AdapterDayjs}>
                      <DatePicker
                        name="startDate"
                        format="DD/MM/YYYY"
                        sx={{
                          mt: 0,
                          "& .MuiInputBase-root": { fontSize: "0.875rem" },
                        }} 
                        onChange={(date:any) =>
                          setDataSelect({
                            ...dataSelect,
                            search_end: date.format("YYYY/MM/DD"),
                          })
                        }
                      />
                       {/* <TextField
                      id="outlined-basic"
                      type="date"
                      variant="outlined"
                      size="small"
                      onChange={(e) =>
                        console.log('e.target.value', e.target.value)
                        // setDataSelect({
                        //   ...dataSelect,
                        //   search_end: e.target.value,
                        // })
                      }
                      value={dataSelect?.search_end}
                    /> */}
                    </LocalizationProvider>
                  </FormControl>
                  <FormControl sx={{ mt: 3 }} size="small">
                    <p>จำนวน {dataFilter.length} เสา</p>
                  </FormControl>
                </Grid>

                <Grid
                  item
                  xs={3}
                  md={3}
                  xl={3}
                  sm={3}
                  sx={{ textAlign: "right" }}
                >
                  <FormControl sx={{ m: 1, minWidth: 120 }} size="small">
                    <br></br>
                    <Button
                      sx={{ minWidth: "", marginBottom: 2 }}
                      size="small"
                      variant="contained"
                      onClick={searchData}
                    >
                      <SearchIcon></SearchIcon>
                      ค้นหา
                    </Button>
                  </FormControl>
                  <FormControl sx={{ m: 1, minWidth: 120 }} size="small">
                    <br></br>
                    <Button
                      sx={{ minWidth: "", marginBottom: 2 }}
                      size="small"
                      variant="contained"
                      color="success"
                      onClick={exportExcel}
                    >
                      <FileUploadIcon></FileUploadIcon>
                      Export
                    </Button>
                  </FormControl>
                </Grid>
              </Grid>
              <CardContent>
                <Table stickyHeader aria-label="sticky table">
                  <TableHead>
                    <TableRow>
                      <TableCell
                        align="center"
                        style={{ border: "1px solid #dddddd" }}
                      >
                        ลำดับ
                      </TableCell>
                      <TableCell
                        align="center"
                        style={{ border: "1px solid #dddddd" }}
                      >
                        เลขที่โครงการ
                      </TableCell>
                      <TableCell
                        align="center"
                        style={{ border: "1px solid #dddddd" }}
                      >
                        หมายเลขเสาไฟ
                      </TableCell>
                      <TableCell
                        align="center"
                        style={{ border: "1px solid #dddddd" }}
                      >
                        ปัญหา
                      </TableCell>
                      <TableCell
                        align="center"
                        style={{ border: "1px solid #dddddd" }}
                      >
                        Phase
                      </TableCell>
                      <TableCell
                        align="center"
                        style={{ border: "1px solid #dddddd" }}
                      >
                        บริษัทเจ้าของโคมไฟ
                      </TableCell>
                      <TableCell
                        align="center"
                        style={{ border: "1px solid #dddddd" }}
                      >
                        สถานที่
                      </TableCell>
                      <TableCell
                        align="center"
                        style={{ border: "1px solid #dddddd" }}
                      >
                        วันที่พบปัญหา
                      </TableCell>
                      <TableCell
                        align="center"
                        style={{ border: "1px solid #dddddd" }}
                      >
                        สถานะ
                      </TableCell>
                      <TableCell
                        align="center"
                        style={{ border: "1px solid #dddddd" }}
                      >
                        รายละเอียด
                      </TableCell>
                      <TableCell
                        align="center"
                        style={{ border: "1px solid #dddddd" }}
                      >
                        วันที่รับทราบปัญหา
                      </TableCell>
                      <TableCell
                        align="center"
                        style={{ border: "1px solid #dddddd" }}
                      >
                        คนรับทราบปัญหา
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {/* ห้ามลบ */}
                    {(rowsPerPage > 0
                      ? dataFilter.slice(
                          page * rowsPerPage,
                          page * rowsPerPage + rowsPerPage
                        )
                      : dataFilter
                    ).map((row, index) => (
                      <TableRow key={index}>
                        <TableCell
                          align="center"
                          style={{ border: "1px solid #dddddd" }}
                        >
                          {index + 1 + page * rowsPerPage}
                        </TableCell>
                        <TableCell
                          align="center"
                          component="th"
                          scope="row"
                          style={{ border: "1px solid #dddddd" }}
                        >
                          {row.project_id}
                        </TableCell>
                        <TableCell
                          align="center"
                          style={{ border: "1px solid #dddddd" }}
                        >
                          {row.device_id}
                        </TableCell>
                        <TableCell
                          align="center"
                          style={{ border: "1px solid #dddddd" }}
                        >
                          {(() => {
                            let nameProgram = "";
                            problemEnum.forEach((e) => {
                              if (row.problem == e.id) {
                                nameProgram = e.name;
                              }
                            });
                            return nameProgram;
                          })()}
                        </TableCell>
                        <TableCell
                          align="center"
                          style={{ border: "1px solid #dddddd" }}
                        >
                          {row.phase}
                        </TableCell>
                        <TableCell
                          align="center"
                          style={{ border: "1px solid #dddddd" }}
                        >
                          {(() => {
                            let nameProgram = "";
                            company.forEach((e) => {
                              if (row.company_id == e.id) {
                                nameProgram = e.company_name;
                              }
                            });
                            return nameProgram;
                          })()}
                        </TableCell>
                        <TableCell
                          align="center"
                          style={{ border: "1px solid #dddddd" }}
                        >
                          {row.address}
                        </TableCell>
                        <TableCell
                          align="center"
                          component="th"
                          scope="row"
                          style={{ border: "1px solid #dddddd" }}
                        >
                          {/* {row.datetime} */}
                          {formatDateTime(row.datetime, 1)}
                        </TableCell>
                        <TableCell
                          align="center"
                          component="th"
                          scope="row"
                          style={{ border: "1px solid #dddddd" }}
                        >
                          <Select
                            value={row?.status ? row?.status : 0}
                            // onBlur={(e) => handleDataTableChange(e, row)}
                            onChange={(e) => handleStatusChange(e, row)}
                            size="small"
                          >
                            {statusEnum.map((e) => (
                              <MenuItem key={e.id} value={e.id}>
                                {e.name}
                              </MenuItem>
                            ))}
                          </Select>
                        </TableCell>
                        <TableCell
                          align="center"
                          component="th"
                          scope="row"
                          style={{ border: "1px solid #dddddd" }}
                        >
                          <TextField
                            type="text"
                            value={row?.description ? row?.description : ""}
                            onBlur={(e) =>
                              handleDataTableBlur(e.target.value, row)
                            }
                            onChange={(e) =>
                              handleDataTableChange(e.target.value, row)
                            }
                            size="small"
                          />
                        </TableCell>
                        <TableCell
                          align="center"
                          component="th"
                          scope="row"
                          style={{ border: "1px solid #dddddd" }}
                        >
                          {row.datetime_sub
                            ? formatDateTime(row.datetime_sub, 2)
                            : null}
                        </TableCell>
                        <TableCell
                          align="center"
                          component="th"
                          scope="row"
                          style={{ border: "1px solid #dddddd" }}
                        >
                          {row.update_by}
                        </TableCell>
                      </TableRow>
                    ))}
                    {/* ห้ามลบ */}
                    {emptyRows > 0 && (
                      <TableRow style={{ height: 53 * emptyRows }}>
                        <TableCell colSpan={6} />
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
              {/* ห้ามลบ */}
              <TablePagination
                rowsPerPageOptions={[10, 25, 100]}
                component="div"
                count={dataFilter.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              />
              {/* ห้ามลบ */}
              {/* <TablePagination
                rowsPerPageOptions={[10, 25, 100]}
                component="div"
                count={0}   
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              /> */}
            </TableContainer>
          </CardContent>
        </Card>
      </Paper>
    </Paperbase>
  );
}

interface TablePaginationActionsProps {
  count: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (
    event: React.MouseEvent<HTMLButtonElement>,
    newPage: number
  ) => void;
}

function TablePaginationActions(props: TablePaginationActionsProps) {
  const theme = useTheme();
  const { count, page, rowsPerPage, onPageChange } = props;

  const handleFirstPageButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    onPageChange(event, 0);
  };

  const handleBackButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    onPageChange(event, page - 1);
  };

  const handleNextButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    onPageChange(event, page + 1);
  };

  const handleLastPageButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    onPageChange(event, Math.max(0, Math.ceil(count / rowsPerPage) - 1));
  };

  return (
    <Box sx={{ flexShrink: 0, ml: 2.5 }}>
      <IconButton
        onClick={handleFirstPageButtonClick}
        disabled={page === 0}
        aria-label="first page"
      >
        {theme.direction === "rtl" ? <LastPageIcon /> : <FirstPageIcon />}
      </IconButton>
      <IconButton
        onClick={handleBackButtonClick}
        disabled={page === 0}
        aria-label="previous page"
      >
        {theme.direction === "rtl" ? (
          <KeyboardArrowRight />
        ) : (
          <KeyboardArrowLeft />
        )}
      </IconButton>
      <IconButton
        onClick={handleNextButtonClick}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label="next page"
      >
        {theme.direction === "rtl" ? (
          <KeyboardArrowLeft />
        ) : (
          <KeyboardArrowRight />
        )}
      </IconButton>
      <IconButton
        onClick={handleLastPageButtonClick}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label="last page"
      >
        {theme.direction === "rtl" ? <FirstPageIcon /> : <LastPageIcon />}
      </IconButton>
    </Box>
  );
}

function createData(name: string, calories: number, fat: number) {
  return { name, calories, fat };
}
