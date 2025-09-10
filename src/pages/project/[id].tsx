import React, { FormEvent, useState, useEffect } from "react";
import { useRouter } from "next/router";
import Paperbase from "@/component/layout";
import Router from "next/router";
import Swal from "sweetalert2";
import { TextField } from "@mui/material";
import Breadcrum from "@/component/layout/Breadcrum";
import { useSession } from "next-auth/react";
import { GoogleMap, useLoadScript, Marker } from "@react-google-maps/api";
import BatteryGauge from "react-battery-gauge";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import Typography from "@mui/material/Typography";
import {
  Box,
  Card,
  CardContent,
  Button,
  Grid,
  Table,
  TableCell,
  TableRow,
  TableBody,
  TableHead,
  TableContainer,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  Paper,
  useMediaQuery,
  createTheme,
  ThemeProvider,
  Backdrop,
  IconButton
} from "@mui/material";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import PhotoIcon from "@mui/icons-material/Photo";
import CloseIcon from "@mui/icons-material/Close";
import { Margin, Padding } from "@mui/icons-material";
import GateWayOff from "@/component/data/gateway_off";
// import { Image } from 'primereact/image';

interface Center {
  device_id?: string;
  device_status?: false;
  lat?: number;
  lng?: number;
  project_id?: string;
}
interface Maps {
  project_id?: string;
  device_id?: string;
  lat?: number;
  lng?: number;
  device_status?: Boolean;
}
interface Project {
  id?: string | undefined;
  project_id?: string | undefined;
  project_name?: string | undefined;
  address?: string | undefined;
  contract?: string | undefined;
  gateway_id?: string | undefined;
  gateway_count?: string | undefined;
  phase?: string | undefined;
  company_id?: string | undefined;
  start_contract?: string | undefined;
  end_contract?: string | undefined;
  tel_gateway?: string | undefined;
  update_by?: string | undefined;
}
interface Lamp {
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
  device_lat?: string | any;
  device_lng?: string | any;
  devices_number?: string | undefined;
  project_id?: string | undefined;
  datetime?: string | undefined;
  device_img?: string | any;
  device_id?: string | any;
}

interface Company {
  id: number;
  company_name: string;
  type: string;
}
const theme = createTheme();

export default function Update() {
  const isSmOrXs = useMediaQuery(theme.breakpoints.down("md"));
  const [showPassword, setShowPassword] = React.useState(false);
  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };
  const [filterMap, setFilterMap] = useState<Maps[]>([]);
  const [deleteId, setDeleteId] = useState<String | null>("");
  const [open, setOpen] = React.useState(false);
  const [selectedImage, setSelectedImage] = useState("");
  const arr = ["จัดการโครงการ"];
  const session = useSession();
  const session_username = session.data?.user?.username;
  const id = useRouter();
  const [maps, setMaps] = React.useState<string>("");
  const uuid = id.query.id;
  const [data, setData] = useState<Project | null>({
    project_id: "",
    project_name: "",
    address: "",
    contract: "",
    gateway_id: "",
    phase: "",
    company_id: "",
    gateway_count: "",
    start_contract: "",
    end_contract: "",
    tel_gateway: "",
    update_by: session_username,
  });
  const [lampdata, setLampData] = useState<Lamp[]>([]);
  const [company, setCompany] = useState<Company[]>([]);
  const [companyType, setCompanyType] = useState<Company[]>([]);
  const [zoom, setZoom] = useState(false);
  const session_company = session.data?.user?.company_id;
  const session_role_id = session?.data?.user?.role_id;
 
  const fetchdata = async () => {
    const get_res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/project/${uuid}`);
    const json = await get_res.json();
    json.update_by = session_username
    json ? setData(json) : null;

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/company`);
    const json1: Company[] = await res.json();
    setCompany(json1);

    const get_type = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/company/${session_company}`);
    const jsonType: Company[] = await get_type.json();
    setCompanyType(jsonType);

    if (json && json.project_id) {
      const lamp_in_project = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/lamp/getLampInProject/${json.project_id}`, {
        method: "POST",
      });

      const json_lamp = await lamp_in_project.json();
      const convertOnToOff = json_lamp.map((row: any) => {
        let now = new Date().getTime();
        let status = row.LampStatus;
        let currentHour = new Date(now).getHours();
        if (row.LampStatus == "ON") {
          if (currentHour >= 6 && currentHour < 18) {
            status = "OFF";
          }
        }
        return { ...row, LampStatus: status };
      });
      setLampData(convertOnToOff);
    } else {
      console.log("project_id is undefined");
    }
  };
  useEffect(() => {
    fetchdata().catch(console.error);
  }, [uuid]);
  const confirmsubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/project`, {
      method: "PUT",
      body: JSON.stringify(data),
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/json",
      },
    });
    if (res) {
      Swal.fire({ title: "แก้ไขข้อมูลสำเร็จ !", text: "", icon: "success" });
      window.location.href = "/project";
    } else {
      Swal.fire({
        title: "เกิดข้อผิดพลาด !",
        text: "ไม่สามารถดำเนินการได้ !",
        icon: "error",
      });
    }
  };

  const validFilterMap = lampdata.filter((position) => position.device_lat !== undefined);
  const center: google.maps.LatLngLiteral =
    validFilterMap.length > 0
      ? {
          lat: parseFloat(validFilterMap[0].device_lat!),
          lng: parseFloat(validFilterMap[0].device_lng!),
        }
      : { lat: 0, lng: 0 };

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
  });
  if (!isLoaded) return <div>Loading...</div>;

  // Define separate marker options for different device types
  const markerOptionOnGateway = {
    icon: {
      url: "/assets/img/on-blue-new.png",
      scaledSize: new window.google.maps.Size(50, 50),
    },
    iconSize: new window.google.maps.Size(50, 50),
  };

  const markerOptionOnRegular = {
    icon: {
      url: "/assets/img/on.png",
      scaledSize: new window.google.maps.Size(50, 50),
    },
    iconSize: new window.google.maps.Size(50, 50),
  };

  const markerOptionoff = {
    icon: {
      url: "/assets/img/off.png",
      scaledSize: new window.google.maps.Size(50, 50),
    },
    iconSize: new window.google.maps.Size(50, 50),
  };

  const titlepage = {
    indexpage: "หน้าแรก",
    pagename: "โครงการ",
    editname: "จัดการโครงการ",
  };

  const countStatus = lampdata.reduce(
    (acc, row) => {
      if (row.datetime && (new Date().getTime() - new Date(row.datetime).getTime()) / 3600000 < 168) {
        acc.online += 1; // นับจำนวนออนไลน์
      } else {
        acc.offline += 1; // นับจำนวนออฟไลน์
      }
      acc.total += 1; // นับจำนวนทั้งหมด
      return acc;
    },
    { online: 0, offline: 0, total: 0 } // กำหนดค่าเริ่มต้นให้ total เป็น 0
  );

  const handleClose = () => {
    setOpen(false);
    setZoom(false);
  };

  const handleClickOpen = (id: string) => {
    setOpen(true);
    setSelectedImage(id);
    setDeleteId(id);
  };

  const getImageUrl = () => {
    if (!selectedImage) return "";
    return selectedImage.startsWith("data")
      ? selectedImage
      : `${process.env.NEXT_PUBLIC_API_KEY_UPLOAD}${selectedImage}`;
  };

  const renderMapContent = () => (
    <Card sx={{ marginBottom: 2 }}>
      <CardContent>
        <Grid item xs={12}>
          <label
            style={{
              marginTop: "1rem",
              marginLeft: "1rem",
              fontSize: "20px",
            }}
          >
            แผนที่
          </label>
          <Grid container spacing={2}>
            <Grid item xl={12} xs={12}>
              <Card>
                <CardContent>
                  <GoogleMap
                    mapContainerStyle={{
                      width: "100%",
                      height: "500px",
                    }}
                    zoom={12}
                    center={center}
                    mapContainerClassName="map-container"
                  >
                    {/* ห้ามลบ */}
                    {lampdata?.map((item, idx) => {
                      const markerOptions = (() => {
                        if (item.datetime) {
                          const now = new Date().getTime();
                          const then = new Date(item.datetime).getTime();
                          const diff = now - then;
                          const hours = diff / (1000 * 60 * 60);
                          const days = diff / (1000 * 60 * 60 * 24);

                          if (item.device_id?.includes("Gateway")) {
                            if (hours <= 1) {
                              return {
                                icon: {
                                  url: "/assets/img/on-blue-new.png", // แสดง on-blue-new เมื่อไม่เกิน 1 ชั่วโมง
                                  scaledSize: new window.google.maps.Size(50, 50),
                                },
                                iconSize: new window.google.maps.Size(50, 50),
                              };
                            } else if (hours > 1 && days < 1) {
                              return {
                                icon: {
                                  url: "/assets/img/lamp-yellow.png", // แสดง lamp-yellow เมื่อเกิน 1 ชั่วโมง แต่ไม่เกิน 1 วัน
                                  scaledSize: new window.google.maps.Size(50, 50),
                                },
                                iconSize: new window.google.maps.Size(50, 50),
                              };
                            } else if (days >= 1 && days < 7) {
                              return {
                                icon: {
                                  url: "/assets/img/on.png", // แสดง on เมื่อเกิน 1 วัน แต่ไม่เกิน 7 วัน
                                  scaledSize: new window.google.maps.Size(50, 50),
                                },
                                iconSize: new window.google.maps.Size(50, 50),
                              };
                            } else {
                              return {
                                icon: {
                                  url: "/assets/img/lamp-red.png", // แสดง lamp-red เมื่อเกิน 7 วัน
                                  scaledSize: new window.google.maps.Size(50, 50),
                                },
                                iconSize: new window.google.maps.Size(50, 50),
                              };
                            }
                          } else {
                            // ... โค้ดสำหรับอุปกรณ์ที่ไม่ใช่ Gateway ...
                            if (hours <= 1) {
                              return {
                                icon: {
                                  url: "/assets/img/lamp-green.png",
                                  scaledSize: new window.google.maps.Size(50, 50),
                                },
                                iconSize: new window.google.maps.Size(50, 50),
                              };
                            } else if (hours > 1 && days < 1) {
                              return {
                                icon: {
                                  url: "/assets/img/lamp-yellow.png",
                                  scaledSize: new window.google.maps.Size(50, 50),
                                },
                                iconSize: new window.google.maps.Size(50, 50),
                              };
                            } else if (days >= 1 && days < 7) {
                              return {
                                icon: {
                                  url: "/assets/img/on.png",
                                  scaledSize: new window.google.maps.Size(50, 50),
                                },
                                iconSize: new window.google.maps.Size(50, 50),
                              };
                            } else {
                              return {
                                icon: {
                                  url: "/assets/img/lamp-red.png",
                                  scaledSize: new window.google.maps.Size(50, 50),
                                },
                                iconSize: new window.google.maps.Size(50, 50),
                              };
                            }
                          }
                        } else {
                          return {
                            icon: {
                              url: "/assets/img/off.png",
                              scaledSize: new window.google.maps.Size(50, 50),
                            },
                            iconSize: new window.google.maps.Size(50, 50),
                          };
                        }
                      })();

                      return (
                        <Marker
                          key={idx}
                          title={`${item.device_id}`}
                          position={{
                            lat: parseFloat(item.device_lat),
                            lng: parseFloat(item.device_lng),
                          }}
                          options={markerOptions}
                          onClick={() => {
                            const googleMapsUrl = `https://www.google.com/maps?q=${item.device_lat},${item.device_lng}`;
                            window.open(googleMapsUrl, "_blank");
                          }}
                        />
                      );
                    })}
                    {/* ห้ามลบ */}
                    {/* Make */}
                    {/* {lampdata?.map((item, idx) => (
                              <Marker
                                key={idx}
                                position={{
                                  lat: parseFloat(item.device_lat),
                                  lng: parseFloat(item.device_lng),
                                }}
                                options={markerOptionon}
                              />
                            ))} */}
                    {/* Make */}
                  </GoogleMap>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );

  const renderImageContent = () => (
    <>
      <Card>
        <CardContent>
          <label
            style={{
              margin: "1rem 1rem 1rem 1rem",
              // marginLeft: "1rem",
              fontSize: "20px",
            }}
          >
            รูปภาพ
          </label>
          <Grid container spacing={2}>
            {lampdata?.map((item, index) => (
              <Grid item xs={6} md={3} sm={3} key={index}>
                <div style={{ textAlign: "center" }} onClick={() => item.device_img && handleClickOpen(item.device_img)}>
                  <p style={{ marginTop: "1rem" }}>{item.device_id}</p>
                  {/* {!item.device_img ? (
                    <PhotoIcon style={{ marginTop: "1rem", width: "100%", height: "100%" }} color="disabled" />
                  ) : (
                    <img style={{ marginTop: "1rem" }} src={item.device_img} width="100%" height="100%" alt={`Device Image ${index + 1}`} />
                  )} */}

                  {!item.device_img ? (
                    <PhotoIcon style={{ marginTop: "1rem", width: "100%", height: "100%" }} color="disabled" />
                  ) : item.device_img.startsWith("data") ? (
                    <img style={{ marginTop: "1rem" }} src={item.device_img} width="100%" height="100%" alt={`Device Image ${index + 1}`} />
                  ) : (
                    <img
                      src={process.env.NEXT_PUBLIC_API_KEY_UPLOAD + item.device_img}
                      alt={`Device Image ${index + 1}`}
                      style={{ marginTop: "1rem" }}       
                      width="100%"
                      height="100%"
                    />
                  )}
                </div>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>
      <Dialog open={open}>
        <DialogTitle>
          {lampdata && selectedImage && (
            <Typography variant="subtitle1">{lampdata.find((item) => item.device_img === selectedImage)?.device_id}</Typography>
          )}
        </DialogTitle>
        <DialogContent>
          {/* {selectedImage && <img src={selectedImage} alt="Selected Image" style={{ width: "auto", height: "350px" }} />} */}
          {!selectedImage ? (
            <PhotoIcon style={{ marginTop: "1rem", width: 150, height: 150 }} color="disabled" />
          ) : (
            <img
              src={getImageUrl()}
              alt="Preview"
              onClick={() => setZoom(true)}
              style={{
                marginTop: "1rem",
                height: "400px",
                maxWidth: "100%",
                cursor: "zoom-in",
              }}
            />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="primary">
            ปิด
          </Button>
        </DialogActions>
      </Dialog>
      {zoom && (
        <Box
          onClick={() => setZoom(false)}
          sx={{
            position: "fixed",
            top: 0,
            left: 0,
            zIndex: 1400,
            width: "100vw",
            height: "100vh",
            bgcolor: "rgba(0, 0, 0, 0.95)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            cursor: "zoom-out",
          }}
        >
          <img
            src={getImageUrl()}
            alt="Zoomed"
            style={{
              maxWidth: "95vw",
              maxHeight: "95vh",
              objectFit: "contain",
            }}
          />
          <IconButton
            onClick={() => setZoom(false)}
            sx={{
              position: "absolute",
              top: 16,
              right: 16,
              color: "#fff",
            }}
          >
            <CloseIcon />
          </IconButton>
        </Box>
         )}
    </>
  );

  const renderTableContent = () => (
    <Card sx={{ marginBottom: 2 }}>
      <CardContent>
        <Grid item xs={12} md={12} sm={12}>
          <label
            style={{
              marginTop: "1rem",
              marginLeft: "1rem",
              fontSize: "20px",
            }}
          >
            ข้อมูลเสาไฟในโครงการ
          </label>
          <TableContainer>
            <Table stickyHeader aria-label="sticky table">
              <TableHead>
                <TableRow>
                  <TableCell align="center">หมายเลขโครงการ</TableCell>
                  <TableCell align="center">หมายเลขเสา</TableCell>
                  <TableCell align="center">สถานะ เปิด/ปิด</TableCell>
                  {/* <TableCell align="center">ระดับแรงดัน (V)</TableCell> */}
                  <TableCell align="center">สถานะการเชื่อมต่อ</TableCell>
                  <TableCell align="center">Datetime</TableCell>
                  {/* <TableCell align="center">อัตราการใช้ไฟ (W)</TableCell> */}
                  <TableCell align="center">แบตเตอรี่ (%)</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {lampdata?.map((row, index) => {
                  return (
                    <TableRow hover role="checkbox" tabIndex={0} key={index}>
                      <TableCell align="center">{row.project_id}</TableCell>
                      <TableCell align="center">
                        {row.device_id && row.device_id.includes("Gateway") ? (
                          <Box
                            sx={{
                              backgroundColor: "lightblue",
                              color: "darkblue",
                              padding: "8px 12px",
                              borderRadius: "8px",
                              fontWeight: "bold",
                              display: "inline-flex",
                              alignItems: "center",
                              border: "2px solid blue",
                            }}
                          >
                            {row.devices_number}&nbsp;GW
                          </Box>
                        ) : (
                          row.devices_number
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
                      <TableCell align="center">
                        {row.datetime &&
                          (() => {
                            const now = new Date().getTime();
                            const then = row.datetime ? new Date(row.datetime).getTime() : 0;
                            const diff = now - then;
                            const hours = diff / (1000 * 60 * 60);
                            const days = diff / (1000 * 60 * 60 * 24);

                            if (hours <= 1) {
                              return <img src="/assets/img/lamp-green.png" alt="lamp-green" />;
                            } else if (hours > 1 && days < 1) {
                              return <img src="/assets/img/lamp-yellow.png" alt="lamp-yellow" />;
                            } else if (days >= 1 && days < 7) {
                              return <img src="/assets/img/on.png" alt="on" />;
                            } else {
                              return <img src="/assets/img/lamp-red.png" alt="lamp-red" />;
                            }
                          })()}
                      </TableCell>
                      <TableCell align="center">{row.datetime}</TableCell>
                      <TableCell align="center">
                        {row.BatterySOC !== null ? <BatteryGauge value={row.BatterySOC} height={40} style={{ width: "9rem" }} /> : "ไม่มีข้อมูล"}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Grid>
      </CardContent>
    </Card>
  );

  return (
    <ThemeProvider theme={theme}>
      <Paperbase>
        <Card sx={{ marginBottom: 2 }}>
          <CardContent>
            <Breadcrumbs aria-label="breadcrumb">
              <Link underline="hover" color="inherit" href="/">
                {titlepage.indexpage}
              </Link>
              <Link underline="hover" color="inherit" href="/project">
                {titlepage.pagename}
              </Link>
              <Typography color="text.primary">{titlepage.editname}</Typography>
            </Breadcrumbs>
          </CardContent>
        </Card>

        <Box component="form" onSubmit={confirmsubmit}>
          <Card>
            <Grid sx={{ paddingTop: "1rem" }} container spacing={1}>
              <Grid item xs={12}>
                <label
                  style={{
                    marginTop: "1rem",
                    marginLeft: "1rem",
                    fontSize: "20px",
                  }}
                >
                  ข้อมูลโครงการ
                </label>
              </Grid>
            </Grid>
            <Grid container sx={{ padding: "1rem" }} spacing={1}>
              <Grid item xs={12} md={3} sm={6}>
                <label style={{ textAlign: "left" }}>หมายเลขโครงการ</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.project_id || ""}
                  required
                  id=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, project_id: e.target.value });
                  }}
                />
              </Grid>
              <Grid item xs={12} md={3} sm={6}>
                <label style={{ textAlign: "left" }}>ชื่อโครงการ</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.project_name || ""}
                  required
                  id=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, project_name: e.target.value });
                  }}
                />
              </Grid>
              <Grid item xs={12} md={3} sm={6}>
                <label style={{ textAlign: "left" }}>เลขที่สัญญา</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  required
                  value={data?.contract || ""}
                  id=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, contract: e.target.value });
                  }}
                />
              </Grid>
              <Grid item xs={12} md={3} sm={6}>
                <label style={{ textAlign: "left" }}>สถานที่</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  required
                  id=""
                  name=""
                  value={data?.address || ""}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, address: e.target.value });
                  }}
                />
              </Grid>
              <Grid item xs={6} md={3} sm={6}>
                <label style={{ textAlign: "left" }}>ประเภท Gateway</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.gateway_id || ""}
                  required
                  id=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, gateway_id: e.target.value });
                  }}
                />
              </Grid>
              <Grid item xs={6} md={3} sm={6}>
                <label style={{ textAlign: "left" }}>จำนวน Gateway</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.gateway_count || ""}
                  required
                  id=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, gateway_count: e.target.value });
                  }}
                />
              </Grid>
              <Grid item xs={6} md={3} sm={6}>
                <label style={{ textAlign: "left" }}>Phase</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.phase || ""}
                  required
                  id=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, phase: e.target.value });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={6}>
                <label style={{ textAlign: "left" }}>บริษัท</label>
                <Select
                  value={data?.company_id || ""}
                  onChange={(event: SelectChangeEvent<any>) => {
                    setData({ ...data, company_id: event.target.value });
                  }}
                  style={{ width: "100%", marginTop: ".5rem" }}
                  disabled={companyType[0]?.type === "b"}
                >
                  {company.map((row) => (
                    <MenuItem key={row.id} value={row.id}>
                      {row.company_name}
                    </MenuItem>
                  ))}
                </Select>
              </Grid>

              <Grid item xs={12} md={3} sm={6}>
                <label style={{ textAlign: "left" }}>วันที่เริ่มสัญญา</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  id=""
                  name=""
                  value={data?.start_contract || ""}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, start_contract: e.target.value });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={6}>
                <label style={{ textAlign: "left" }}>วันที่หมดสัญญา</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  id=""
                  name=""
                  value={data?.end_contract || ""}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, end_contract: e.target.value });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={6}>
                <label style={{ textAlign: "left" }}>เบอร์ GateWay</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  id=""
                  name=""
                  value={data?.tel_gateway || ""}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, tel_gateway: e.target.value });
                  }}
                />
              </Grid>
            </Grid>
          </Card>
          <Grid container spacing={1}>
            <Grid item xs={2} md={5} sm={4}></Grid>
            <Grid item xs={4} md={1} sm={2}>
              <Button
                fullWidth
                color="success"
                type="submit"
                variant="contained"
                disabled={Number(session_role_id) !== 1}
                sx={{ marginTop: 2, marginBottom: 2 }}
              >
                ยืนยัน
              </Button>
            </Grid>
            <Grid item xs={4} md={1} sm={2}>
              <Button
                fullWidth
                color="error"
                variant="contained"
                // endIcon={<SendIcon />}
                sx={{ marginTop: 2, marginBottom: 2 }}
                onClick={() => {
                  Router.push("/project");
                }}
              >
                ยกเลิก
              </Button>
            </Grid>
            <Grid item xs={2} md={5} sm={4}></Grid>
          </Grid>

          <Card sx={{ marginTop: "1rem", padding: "1rem" }}>
            <div style={{ display: "flex", justifyContent: "center", fontSize: "20px", fontWeight: "bold" }}>
              <label style={{ marginRight: "40px" }}>
                ทั้งหมด: <span>{countStatus.total}</span>
              </label>
              <label style={{ marginRight: "20px" }}>
                ออนไลน์: <span style={{ color: "green" }}>{countStatus.online}</span>
              </label>
              <label style={{ marginLeft: "20px" }}>
                ออฟไลน์: <span style={{ color: "red" }}>{countStatus.offline}</span>
              </label>
            </div>
          </Card>

          <Grid container spacing={2} sx={{ marginTop: ".5rem" }}>
            {isSmOrXs ? (
              <>
                <Grid item xs={12} md={12} sm={12}>
                  {renderMapContent()}
                </Grid>
                <Grid item xs={12} md={12} sm={12}>
                  {renderTableContent()}
                </Grid>
                <Grid item xs={12} md={12} sm={12}>
                  {renderImageContent()}
                </Grid>
              </>
            ) : (
              <>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6} sm={12}>
                    <Grid container spacing={1}>
                      <Grid item xs={12}>
                        {renderMapContent()}
                      </Grid>

                      <Grid item xs={12} md={12} sm={12}>
                        {renderImageContent()}
                      </Grid>
                    </Grid>
                  </Grid>
                  <Grid item xs={12} md={6} sm={12}>
                    {renderTableContent()}
                  </Grid>
                </Grid>
              </>
            )}
          </Grid>
        </Box>
      </Paperbase>
    </ThemeProvider>
  );
}
