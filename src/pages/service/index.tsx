import React, { useState, useEffect, useRef } from "react";
import Paperbase from "@/component/layout";
import Swal from "sweetalert2";
import { MqttRootData } from "types/public-type";
import { useSession } from "next-auth/react";
import Router from "next/router";
import {
  Paper,
  Typography,
  Breadcrumbs,
  Card,
  CardContent,
  Link,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Button,
  TextField,
  Tabs,
  Tab,
  Box
} from "@mui/material";
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import { GoogleMap, useLoadScript, Marker } from "@react-google-maps/api";
import ExcelService from "@/component/excel/excel_service";
import ExcelServiceBefore from "@/component/excel/excel_service_before";
interface Lamp {
  id?: string | undefined;
  Node_ID?: string | undefined;
  Dev_ID?: string | undefined;
  LampStatus?: string | undefined;
  lat?: string | any;
  lng?: string | any;
  project_id?: string | undefined;
  datetime?: string | undefined;
  device_id?: string | any;
  project_name?: string | undefined;
  address: string | undefined
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const titlepage = { indexpage: "หน้าแรก", pagename: "เซอร์วิส" };

export default function Index() {
  const session = useSession();
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [lampData, setLampData] = useState<Lamp[]>([]);
  const [lampDataBefore, setLampDataBefore] = useState<Lamp[]>([]);
  const [value, setValue] = React.useState(0);
  const [mapCenter, setMapCenter] = useState({
    lat: 14.975419,
    lng: 102.082903,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const textFieldRef = useRef<HTMLInputElement>(null);
  const fetchdetail = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/lamp_data_left`);
    const json = await res.json();
    const filteredDataStatusOff = json.filter(
      (row: any) => (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 > 168 || row.datetime === null
    );
    setLampData(filteredDataStatusOff);

    const filteredDataBefore10PM = json.filter((row: any) => {
      const rowDatetime = new Date(row.datetime ?? "");
      const now = new Date();

      // ตรวจสอบว่า datetime อยู่ในช่วง 168 ชั่วโมง (7 วัน)
      const isWithin7Days = (now.getTime() - rowDatetime.getTime()) / 3600000 <= 168;

      // ตรวจสอบว่าเวลาอยู่ในช่วง 18:00 - 22:00
      const hour = rowDatetime.getHours();
      const isWithinTimeRange = hour >= 18 && hour < 22;

      // ตรวจสอบว่า LampStatus เป็น "OFF"
      const isLampOff = row.LampStatus === "OFF";

      return isWithin7Days && isWithinTimeRange && isLampOff;
    });
    setLampDataBefore(filteredDataBefore10PM);
  };

  useEffect(() => {
    if (textFieldRef.current) {
      textFieldRef.current.focus();
    }
    fetchdetail();
  }, [session.status, searchTerm]);

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
  });
  if (!isLoaded) return <div>Loading...</div>;

  const markerOptionoff = {
    icon: {
      url: "/assets/img/off.png",
      scaledSize: new window.google.maps.Size(20, 20),
    },
    iconSize: new window.google.maps.Size(20, 20),
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const handleExportToExcel = () => {
    ExcelService({ lampData });
  };
  const handleBeforeExportToExcel = () => {
    ExcelServiceBefore({ lampDataBefore });
  };

  const filteredLampData = lampData.filter((lamp) => {
    const search = searchTerm.toLowerCase();
    return (
      (lamp.project_name && lamp.project_name.toLowerCase().includes(search)) ||
      (lamp.project_id && lamp.project_id.toLowerCase().includes(search)) ||
      (lamp.device_id && lamp.device_id.toLowerCase().includes(search))
    );
  });

  const filteredLampDataBefore = lampDataBefore.filter((lamp) => {
    const search = searchTerm.toLowerCase();
    return (
      (lamp.project_name && lamp.project_name.toLowerCase().includes(search)) ||
      (lamp.project_id && lamp.project_id.toLowerCase().includes(search)) ||
      (lamp.device_id && lamp.device_id.toLowerCase().includes(search))
    );
  });

  function CustomTabPanel(props: TabPanelProps) {
    const { children, value, index, ...other } = props;

    return (
      <div
        role="tabpanel"
        hidden={value !== index}
        id={`simple-tabpanel-${index}`}
        aria-labelledby={`simple-tab-${index}`}
        {...other}
      >
        {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
      </div>
    );
  }

  function a11yProps(index: number) {
    return {
      id: `simple-tab-${index}`,
      'aria-controls': `simple-tabpanel-${index}`,
    };
  }

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue); // ต้องใช้ setValue เพื่ออัพเดตค่า value ของ Tabs
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  return (
    <Paperbase>
      {/* bread cums */}
      <Breadcrumbs aria-label="breadcrumb">
        <Link underline="hover" color="inherit" href="/">
          {titlepage.indexpage}
        </Link>
        <Typography color="text.primary">{titlepage.pagename}</Typography>
      </Breadcrumbs>

      <Card sx={{ marginTop: "1rem" }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={6}>
              <Typography variant="h6">
                ออฟไลน์ทั้งหมด: <span style={{ color: "red" }}>
                  {value === 0 ? lampData.length : lampDataBefore.length}
                </span>
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      <Card sx={{ marginTop: ".5rem" }}>
        <CardContent>
          <Grid item xs={12}>
            <Grid container spacing={2}>
              <Grid item xl={12} xs={12}>
                <Card>
                  <CardContent>
                    <GoogleMap
                      mapContainerStyle={{
                        width: "100%",
                        height: "550px",
                      }}
                      zoom={12}
                      center={mapCenter}
                      mapContainerClassName="map-container"
                    >
                      {/* ห้ามลบ */}
                      {(value === 0 ? lampData : lampDataBefore)?.map((item, idx) => {
                        return (
                          <Marker
                            title={`เลขเสา ${item.device_id} โครงการ ${item.project_id} \nสถานที่ตั้ง ${item.address}`}
                            key={idx}
                            position={{
                              lat: parseFloat(item.lat),
                              lng: parseFloat(item.lng),
                            }}
                            options={markerOptionoff}
                          />
                        );
                      })}
                    </GoogleMap>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
      {/* </Paper> */}
      <Card sx={{ marginTop: "1rem" }}>
        <Box sx={{ width: '100%' }}>
          <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
            <Tabs value={value} onChange={handleChange} aria-label="basic tabs example">
              <Tab label="ขาดการเชื่อมต่อ" {...a11yProps(0)} />
              <Tab label="ไฟดับก่อน 22.00 น." {...a11yProps(1)} />
            </Tabs>
          </Box>
          {/* Tap 1  */}
          <CustomTabPanel value={value} index={0}>
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={10}>
                  <TextField
                    fullWidth
                    label="ค้นหาโครงการ, หมายเลขโครงการ หรือ หมายเลขเสา"
                    variant="outlined"
                    size="small"
                    value={searchTerm}
                    onChange={handleSearchChange}
                    inputRef={textFieldRef} // ใช้ ref เพื่อควบคุมฟิลด์
                    autoFocus
                  />
                </Grid>
                <Grid item xs={2}>
                  <Button onClick={handleExportToExcel} variant="contained" startIcon={<FileDownloadIcon />} color="success">
                    Excel
                  </Button>
                </Grid>
              </Grid>
              <TableContainer>
                <Table stickyHeader aria-label="sticky table">
                  <TableHead>
                    <TableRow>
                      <TableCell align="center">ลำดับ</TableCell>
                      <TableCell align="center">โครงการ</TableCell>
                      <TableCell align="center">หมายเลขโครงการ</TableCell>
                      <TableCell align="center">หมายเลขเสา</TableCell>
                      <TableCell align="center">ละติจูด, ลองจิจูด</TableCell>
                      <TableCell align="center">สถานะการเชื่อมต่อ</TableCell>
                      <TableCell align="center">สถานะ เปิด/ปิด</TableCell>
                      <TableCell align="center">เวลาขาดการเชื่อมต่อ</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredLampData.length > 0 ? (
                      filteredLampData
                        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                        .map((row, index) => (
                          <TableRow hover role="checkbox" tabIndex={0} key={index}>
                            <TableCell align="center">{index + 1 + page * rowsPerPage}</TableCell>
                            <TableCell align="center">{row.project_name}</TableCell>
                            <TableCell align="center">{row.project_id}</TableCell>
                            <TableCell align="center">{row.device_id}</TableCell>
                            <TableCell align="center">
                              {row.lat}, {row.lng}
                            </TableCell>
                            <TableCell align="center">
                              {row.datetime &&
                                (new Date().getTime() - new Date(row.datetime).getTime()) / 3600000 < 24 ? (
                                <img src="/assets/img/on.png" alt="" />
                              ) : (
                                <img src="/assets/img/off.png" alt="" />
                              )}
                            </TableCell>
                            <TableCell align="center">
                              {row.LampStatus === "ON" ? (
                                <img src="/assets/img/light-on.png" alt="" />
                              ) : row.LampStatus === "OFF" ? (
                                <img src="/assets/img/light-off.png" alt="" />
                              ) : (
                                "ไม่มีข้อมูล"
                              )}
                            </TableCell>
                            <TableCell align="center">{row.datetime}</TableCell>
                          </TableRow>
                        ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={8} align="center">
                          ไม่พบข้อมูล
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>

                </Table>
              </TableContainer>
            </CardContent>
            <TablePagination
              rowsPerPageOptions={[10, 25, 100]}
              component="div"
              count={filteredLampData.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </CustomTabPanel>
          {/* Tap 2  */}
          <CustomTabPanel value={value} index={1}>
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={10}>
                  <TextField
                    fullWidth
                    label="ค้นหาโครงการ, หมายเลขโครงการ หรือ หมายเลขเสา"
                    variant="outlined"
                    size="small"
                    value={searchTerm}
                    onChange={handleSearchChange}
                    inputRef={textFieldRef} // ใช้ ref เพื่อควบคุมฟิลด์
                    autoFocus
                  />
                </Grid>
                <Grid item xs={2}>
                  <Button onClick={handleBeforeExportToExcel} variant="contained" startIcon={<FileDownloadIcon />} color="success">
                    Excel
                  </Button>
                </Grid>
              </Grid>
              <TableContainer>
                <Table stickyHeader aria-label="sticky table">
                  <TableHead>
                    <TableRow>
                      <TableCell align="center">ลำดับ</TableCell>
                      <TableCell align="center">โครงการ</TableCell>
                      <TableCell align="center">หมายเลขโครงการ</TableCell>
                      <TableCell align="center">หมายเลขเสา</TableCell>
                      <TableCell align="center">ละติจูด, ลองจิจูด</TableCell>
                      <TableCell align="center">สถานะการเชื่อมต่อ</TableCell>
                      <TableCell align="center">สถานะ เปิด/ปิด</TableCell>
                      <TableCell align="center">เวลาขาดการเชื่อมต่อ</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredLampDataBefore.length > 0 ? (
                      filteredLampDataBefore
                        .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                        .map((row, index) => (
                          <TableRow hover role="checkbox" tabIndex={0} key={index}>
                            <TableCell align="center">{index + 1 + page * rowsPerPage}</TableCell>
                            <TableCell align="center">{row.project_name}</TableCell>
                            <TableCell align="center">{row.project_id}</TableCell>
                            <TableCell align="center">{row.device_id}</TableCell>
                            <TableCell align="center">
                              {row.lat}, {row.lng}
                            </TableCell>
                            <TableCell align="center">
                              {row.datetime &&
                                (new Date().getTime() - new Date(row.datetime).getTime()) / 3600000 < 24 ? (
                                <img src="/assets/img/on.png" alt="" />
                              ) : (
                                <img src="/assets/img/off.png" alt="" />
                              )}
                            </TableCell>
                            <TableCell align="center">
                              {row.LampStatus === "ON" ? (
                                <img src="/assets/img/light-on.png" alt="" />
                              ) : row.LampStatus === "OFF" ? (
                                <img src="/assets/img/light-off.png" alt="" />
                              ) : (
                                "ไม่มีข้อมูล"
                              )}
                            </TableCell>
                            <TableCell align="center">{row.datetime}</TableCell>
                          </TableRow>
                        ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={8} align="center">
                          ไม่พบข้อมูล
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>

                </Table>
              </TableContainer>
            </CardContent>
            <TablePagination
              rowsPerPageOptions={[10, 25, 100]}
              component="div"
              count={filteredLampDataBefore.length}
              rowsPerPage={rowsPerPage}
              page={page}
              onPageChange={handleChangePage}
              onRowsPerPageChange={handleChangeRowsPerPage}
            />
          </CustomTabPanel>
        </Box>
      </Card>
    </Paperbase>
  );
}
