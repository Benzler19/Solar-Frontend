import Paperbase from "@/component/layout";
import * as React from "react";
import { useState, useEffect } from "react";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Grid from "@mui/material/Grid";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import { useSession } from "next-auth/react";
import Router from "next/router";
import SolarCount from "@/component/data/solar_count";
import SolarOn from "@/component/data/solar_on";
import SolarOff from "@/component/data/solar_off";
import SolarProject from "@/component/data/solar_project";
import { GoogleMap, useLoadScript, Marker } from "@react-google-maps/api";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import InputLabel from "@mui/material/InputLabel";
import FormControl from "@mui/material/FormControl";
import MenuItem from "@mui/material/MenuItem";
import Avatar from "@mui/material/Avatar";
import Stack from "@mui/material/Stack";
import Checkbox from "@mui/material/Checkbox";
import StatusOnOff from "@/component/data_pubic/status_on_off";
import ConnectStatus from "@/component/data_pubic/connect_status";
import On from "@/component/data_pubic/on";
import Off from "@/component/data_pubic/off";
import ImageList from "@mui/material/ImageList";
import ImageListItem from "@mui/material/ImageListItem";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
interface Project {
  id?: string | undefined;
  project_id?: string | undefined;
  project_name?: string | undefined;
  address?: string | undefined;
  contract?: string | undefined;
  gateway_id?: string | undefined;
  phase?: string | undefined;
}

interface Maps {
  project_id?: string;
  device_id?: string;
  lat?: number;
  lng?: number;
  device_status?: Boolean;
  datetime?: string | undefined;
  LampStatus?: string | undefined;
  num?: string | undefined;
  project_name?: string | undefined;
  address?: string | undefined;
  lamp_id?: string | undefined;
  gateway_id?: string | undefined;
  phase?: string | undefined;
}

interface Center {
  device_id?: string;
  device_status?: false;
  lat?: number;
  lng?: number;
  project_id?: string;
}

interface District {
  district_name: string;
  lat: number;
  lng: number;
  district_number: number;
}

interface LatLngLiteral {
  lat: number;
  lng: number;
}

function handleClick(event: React.MouseEvent<HTMLDivElement, MouseEvent>) {
  event.preventDefault();
  console.info("You clicked a breadcrumb.");
}

export default function Home() {
  const session = useSession();
  const processedMaps: string[] = [];
  const checkMap: string[] = [];
  const [projectNum, setProjectNum] = useState<Project[]>([]);
  const [multiMap, setMultiMap] = useState<Maps[]>([]);
  const [filterMap, setFilterMap] = useState<Maps[]>([]);
  const [project, setProject] = useState<Maps[]>([]);
  const [maps, setMaps] = React.useState<string>("");
  const [District, setDistrict] = React.useState<number | "">("");
  const [soom, setSoom] = React.useState<number>(8.5);
  const [checked, setChecked] = React.useState([false, false]);
  const [selectedGatewayId, setSelectedGatewayId] = useState<string>("");
  const [mapCenter, setMapCenter] = useState({
    lat: 14.975419,
    lng: 102.082903,
  });

  const handleChange1 = (event: React.ChangeEvent<HTMLInputElement>) => {
    setChecked([event.target.checked, event.target.checked]);
  };

  // const handleChangeProjectNumber = (
  //   event: SelectChangeEvent<string>
  // ): void => {
  //   const selectedValue = event.target.value
  //   setMaps(selectedValue)

  //   const filteredData = multiMap.filter((row) => {
  //     const isProjectMatched =
  //       selectedValue === "" || row.project_id === selectedValue
  //     const isDeviceStatusMatched =
  //       !checked[0] ||
  //       ((new Date().getTime() - new Date(row.datetime ?? "").getTime()) /
  //         3600000 <=
  //         1 &&
  //         row.LampStatus === "ON")
  //     const isDeviceMissingMatched =
  //       !checked[1] ||
  //       ((new Date().getTime() - new Date(row.datetime ?? "").getTime()) /
  //         3600000 <=
  //         1 &&
  //         row.LampStatus === "OFF")
  //     const isDeviceMissingMatchedOff =
  //       !checked[2] ||
  //       (new Date().getTime() - new Date(row.datetime ?? "").getTime()) /
  //         3600000 >
  //         1 ||
  //       row.datetime === null

  //     return (
  //       isProjectMatched &&
  //       isDeviceStatusMatched &&
  //       isDeviceMissingMatched &&
  //       isDeviceMissingMatchedOff
  //     )
  //   })

  //   setFilterMap(filteredData)
  // }
  // ห้ามลบ
  const handleCheckboxChange = (index: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const newChecked = [...checked];
    newChecked[index] = event.target.checked;
    setChecked(newChecked);

    const filterData = (data: any[]) =>
      data.filter((row) => {
        const isProjectMatched = maps === "" || row.project_id === maps;
        const currentTime = new Date().getTime();
        const rowTime = new Date(row.datetime ?? "").getTime();
        const hoursDifference = (currentTime - rowTime) / 3600000;

        //   const isDeviceStatusMatched =
        //     (!newChecked[0] && !newChecked[1] && !newChecked[2]) ||
        //     (newChecked[0] && hoursDifference <= 1 && row.LampStatus === "ON") ||
        //     (newChecked[1] && hoursDifference <= 1 && row.LampStatus === "OFF") ||
        //     (newChecked[2] &&
        //       ((hoursDifference > 72 || row.datetime === null || row.datetime === undefined)));

        //   return isProjectMatched && isDeviceStatusMatched;
        // });
        const isDeviceStatusMatched =
          (!newChecked[0] && !newChecked[1] && !newChecked[2]) ||
          (newChecked[0] && hoursDifference <= 1 && row.LampStatus === "ON") ||
          (newChecked[1] && hoursDifference <= 1 && row.LampStatus === "OFF") ||
          (newChecked[2] && (hoursDifference > 1 || row.datetime === null || row.datetime === undefined));

        return isProjectMatched && isDeviceStatusMatched;
      });

    if (selectedGatewayId) {
      setFilterMap(filterData(project));
    } else {
      setFilterMap(filterData(multiMap));
    }
  };

  // ห้ามลบ

  // const handleCheckboxChange =
  //   (index: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
  //     const newChecked = [...checked]
  //     newChecked[index] = event.target.checked
  //     setChecked(newChecked)

  //     const filteredData = multiMap.filter((row) => {
  //       const isProjectMatched = maps === "" || row.project_id === maps
  //       const isDeviceStatusMatched =
  //         (!newChecked[0] && !newChecked[1] && !newChecked[2]) ||
  //         (newChecked[0] && row.LampStatus === "ON") ||
  //         (newChecked[1] && row.LampStatus === "OFF") ||
  //         (newChecked[2] && row.datetime === null)

  //       return isProjectMatched && isDeviceStatusMatched
  //     })

  //     setFilterMap(filteredData)
  //   }

  const handleChangePhase = (event: SelectChangeEvent<string>): void => {
    const selectedValue = event.target.value;
    setSelectedGatewayId(selectedValue);

    const filteredData = multiMap.filter((row) => {
      const isGatewayMatched = selectedValue === "" || row.phase === selectedValue;
      const isDeviceStatusMatched =
        !checked[0] || ((new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 <= 1 && row.LampStatus === "ON");
      const isDeviceMissingMatched =
        !checked[1] || ((new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 <= 1 && row.LampStatus === "OFF");
      const isDeviceMissingMatchedOff =
        !checked[2] || (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 > 1 || row.datetime === null;

      return isGatewayMatched && isDeviceStatusMatched && isDeviceMissingMatched && isDeviceMissingMatchedOff;
    });
    setFilterMap(filteredData);
    setProject(filteredData);
    if (filteredData.length > 0) {
      setMapCenter({
        lat: filteredData[0].lat ?? 0,
        lng: filteredData[0].lng ?? 0,
      });
    } else {
      setMapCenter({ lat: 14.975419, lng: 102.082903 });
    }
  };

  const validFilterMap = filterMap.filter((position) => position.lat !== undefined);

  const center: google.maps.LatLngLiteral =
    validFilterMap.length > 0 ? { lat: validFilterMap[0].lat!, lng: validFilterMap[0].lng! } : { lat: 14.975419, lng: 102.082903 };

  const fetchdetail = async () => {
    const res_project = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/project`);
    const json_project = await res_project.json();
    const del_test_site = json_project.filter((item: any) => item.project_id !== "6688");
    setProjectNum(del_test_site);

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/lamp_data_left`);
    const json = await res.json();
    const del_test_device = json.filter((item: any) => item.project_id !== "6688");
    setMultiMap(del_test_device);
  };

  useEffect(() => {
    const hasReloaded = localStorage.getItem("hasReloaded");
    if (session.status === "authenticated") {
      Router.replace("/index");
    }

    if (!hasReloaded) {
      localStorage.setItem("hasReloaded", "true");
      window.location.reload();
    } else {
      fetchdetail();
    }
  }, [session.status]);

  useEffect(() => {
    setFilterMap(multiMap);
  }, [multiMap]);

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
  });

  if (!isLoaded) return <div>Loading...</div>;

  const lightOn = {
    icon: {
      url: "/assets/img/idea.png",
      scaledSize: new window.google.maps.Size(20, 20),
    },
    iconSize: new window.google.maps.Size(20, 20),
  };

  const lightOff = {
    icon: {
      url: "/assets/img/turn-off.png",
      scaledSize: new window.google.maps.Size(20, 20),
    },
    iconSize: new window.google.maps.Size(20, 20),
  };

  const markerOptionsOff = {
    icon: {
      url: "/assets/img/broken-link.png",
      scaledSize: new window.google.maps.Size(20, 20),
    },
    iconSize: new window.google.maps.Size(20, 20),
  };

  const mapDistrict = (event: SelectChangeEvent<number>): void => {
    const selectedValue = event.target.value.toString();

    setDistrict(parseInt(selectedValue));
    if (selectedValue === "0") {
      setSoom(8.5);
    } else {
      setSoom(11);
    }
    const selectedDistrict = district_rows.find((row) => row.district_number === parseInt(selectedValue));
    if (selectedDistrict) {
      setMapCenter({ lat: selectedDistrict.lat, lng: selectedDistrict.lng });
    }
  };

  const district_rows: District[] = [
    {
      district_name: "ทั้งหมด",
      lat: 14.975419,
      lng: 102.082903,
      district_number: 0,
    },
    {
      district_name: "เมือง",
      lat: 14.9709876,
      lng: 102.0997781,
      district_number: 1,
    },
    {
      district_name: "ขามทะเลสอ",
      lat: 14.961218,
      lng: 101.947996,
      district_number: 2,
    },
    {
      district_name: "โนนไทย",
      lat: 15.198372,
      lng: 102.069787,
      district_number: 3,
    },
    {
      district_name: "โชคชัย",
      lat: 14.732199,
      lng: 102.16329,
      district_number: 4,
    },
    {
      district_name: "เฉลิมพระเกียรติ",
      lat: 15.005027,
      lng: 102.271803,
      district_number: 5,
    },
    {
      district_name: "โนนแดง",
      lat: 15.411019,
      lng: 102.540193,
      district_number: 6,
    },
    {
      district_name: "ปักธงชัย",
      lat: 14.718758,
      lng: 102.021385,
      district_number: 7,
    },
    {
      district_name: "สูงเนิน",
      lat: 14.899024,
      lng: 101.820664,
      district_number: 8,
    },
    {
      district_name: "โนนสูง",
      lat: 15.179833,
      lng: 102.256962,
      district_number: 9,
    },
    {
      district_name: "จักราช",
      lat: 15.013356,
      lng: 102.413217,
      district_number: 10,
    },
    {
      district_name: "สีคิ้ว",
      lat: 14.892504,
      lng: 101.723084,
      district_number: 11,
    },
    {
      district_name: "ขามสะแกแสง",
      lat: 15.32962,
      lng: 102.170762,
      district_number: 12,
    },
    {
      district_name: "พระทองคำ",
      lat: 15.306618,
      lng: 101.981597,
      district_number: 13,
    },
    {
      district_name: "หนองบุญมาก",
      lat: 14.739958,
      lng: 102.365638,
      district_number: 14,
    },
    {
      district_name: "ครบุรี",
      lat: 14.523851,
      lng: 102.248537,
      district_number: 15,
    },
    {
      district_name: "พิมาย",
      lat: 15.220528,
      lng: 102.485663,
      district_number: 16,
    },
    {
      district_name: "ห้วยแถลง",
      lat: 14.997185,
      lng: 102.638875,
      district_number: 17,
    },
    {
      district_name: "วังน้ำเขียว",
      lat: 14.417787,
      lng: 101.850211,
      district_number: 18,
    },
    {
      district_name: "คง",
      lat: 15.441275,
      lng: 102.328606,
      district_number: 19,
    },
    {
      district_name: "ด่านขุนทด",
      lat: 15.20973,
      lng: 101.765851,
      district_number: 20,
    },
    {
      district_name: "ปากช่อง",
      lat: 14.712341,
      lng: 101.421928,
      district_number: 21,
    },
    {
      district_name: "บ้านเหลื่อม",
      lat: 15.60855,
      lng: 102.130295,
      district_number: 22,
    },
    {
      district_name: "เสิงสาง",
      lat: 14.426147,
      lng: 102.460369,
      district_number: 23,
    },
    {
      district_name: "เทพารักษ์",
      lat: 15.309545,
      lng: 101.551199,
      district_number: 24,
    },
    {
      district_name: "ประทาย",
      lat: 15.5336,
      lng: 102.722543,
      district_number: 25,
    },
    {
      district_name: "ชุมพวง",
      lat: 15.348679,
      lng: 102.742091,
      district_number: 26,
    },
    {
      district_name: "บัวใหญ่",
      lat: 15.583191,
      lng: 102.423061,
      district_number: 27,
    },
    {
      district_name: "เมืองยาง",
      lat: 15.423787,
      lng: 102.90079,
      district_number: 28,
    },
    {
      district_name: "แก้งสนามนาง",
      lat: 15.749683,
      lng: 102.254594,
      district_number: 29,
    },
    {
      district_name: "บัวลาย",
      lat: 15.662487,
      lng: 102.526748,
      district_number: 30,
    },
    {
      district_name: "สีดา",
      lat: 15.542461,
      lng: 102.565889,
      district_number: 31,
    },
    {
      district_name: "ลำทะเมนชัย",
      lat: 15.352854,
      lng: 102.9175,
      district_number: 32,
    },
  ];

  const handleClickSrc = () => {
    window.location.href = "https://www.koratpao.go.th/contact/";
  };

  const uniqueGatewayIds = Array.from(new Set(projectNum.map((row) => row.phase))).sort((a: any, b: any) => a - b);
  const uniqueProjectIds = Array.from(new Set(project.map((row) => row.project_id))).sort((a: any, b: any) => a - b);

  return (
    <>
      <Paperbase>
        <div role="presentation" onClick={handleClick} style={{ marginBottom: "1rem" }}>
          <Breadcrumbs aria-label="breadcrumb">
            <Link underline="hover" color="inherit" href="/">
              สำหรับประชาชนทั่วไป
            </Link>
          </Breadcrumbs>
        </div>
        <Box>
          <Grid container spacing={{ xs: 1, md: 3 }} columns={{ xs: 1, sm: 6, md: 12 }}>
            <Grid item xs={1} sm={3} md={3}>
              <SolarProject title="โครงการ" selectedPhase={selectedGatewayId} />
            </Grid>
            <Grid item xs={1} sm={3} md={3}>
              <SolarCount title="จำนวนทั้งหมด" selectedPhase={selectedGatewayId} />
            </Grid>
            <Grid item xs={1} sm={3} md={3}>
              <ConnectStatus title="สถานะการเชื่อมต่อ" selectedPhase={selectedGatewayId} lampData={filterMap}/>
            </Grid>
            <Grid item xs={1} sm={3} md={3}>
              <StatusOnOff title="สถานะการเปิด / ปิด ไฟ" selectedPhase={selectedGatewayId} lampData={filterMap}/>
            </Grid>
          </Grid>
        </Box>

        <Box marginTop={3}>
          <Grid container spacing={1}>
            <Grid item xs={12} sm={6} md={2} xl={2}>
              {/* <FormControl sx={{
                m: 1, width: "100%",
                "@media (max-width: 300px)": {
                  width: "auto",
                },
              }}>
                <InputLabel id="demo-simple-select-autowidth-label">
                  เลือก phase
                </InputLabel>
                <Select
                  labelId="demo-simple-select-standard-label"
                  id="demo-simple-select-standard"
                  value={selectedGatewayId}
                  onChange={handleChangePhase}
                  label="เลือกเฟส"
                  style={{ width: "100%" }}
                >
                  <MenuItem value="">
                    <em>ทั้งหมด</em>
                  </MenuItem>
                  {uniqueGatewayIds.map((gateway_id) => (
                    <MenuItem key={gateway_id} value={gateway_id}>
                      {gateway_id}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl> */}
            </Grid>
            <Grid item xs={12} sm={6} md={2} xl={2}>
              <FormControl
                sx={{
                  m: 1,
                  width: "100%",
                  "@media (max-width: 300px)": {
                    width: "auto",
                  },
                }}
              >
                <InputLabel id="demo-simple-select-autowidth-label">เลือกอำเภอ</InputLabel>
                <Select
                  labelId="demo-simple-select-standard-label"
                  id="demo-simple-select-standard"
                  value={District}
                  onChange={mapDistrict}
                  label="หมายเลขโครงการ"
                  style={{ width: "100%" }}
                >
                  {district_rows.map((row) => (
                    <MenuItem key={row.district_number} value={row.district_number}>
                      {row.district_name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2.5} xl={2}>
              <FormControl
                sx={{
                  mt: 2,
                  width: "100%",
                  "@media (max-width: 300px)": {
                    width: "auto",
                  },
                }}
              >
                <Stack direction="row" alignItems="center">
                  <Checkbox checked={checked[0]} onChange={handleCheckboxChange(0)} value="1" />

                  <Avatar
                    alt="on"
                    src="/assets/img/idea.png"
                    style={{
                      marginTop: "0.3rem",
                      width: "40px",
                      height: "40px",
                    }}
                  />
                  <label
                    style={{
                      marginTop: "0.3rem",
                      fontSize: "0.8rem",
                      marginLeft: "0.3rem",
                    }}
                  >
                    สถานะการเปิดไฟ
                  </label>
                </Stack>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={2.5} xl={2}>
              <FormControl
                sx={{
                  m: 2,
                  width: "100%",
                  "@media (max-width: 300px)": {
                    width: "auto",
                  },
                }}
              >
                <Stack direction="row" alignItems="center">
                  <Checkbox checked={checked[1]} value="0" onChange={handleCheckboxChange(1)} />
                  <Avatar
                    alt="on"
                    src="/assets/img/turn-off.png"
                    style={{
                      marginTop: "0.3rem",
                      width: "40px",
                      height: "40px",
                    }}
                  />
                  <label
                    style={{
                      marginTop: "0.3rem",
                      fontSize: "0.8rem",
                      marginLeft: "0.3rem",
                    }}
                  >
                    สถานะการปิดไฟ
                  </label>
                </Stack>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={6} md={3} xl={2}>
              <FormControl
                sx={{
                  m: 2,
                  width: "100%",
                  "@media (max-width: 300px)": {
                    width: "auto",
                  },
                }}
              >
                <Stack direction="row" alignItems="center">
                  <Checkbox checked={checked[2]} value="0" onChange={handleCheckboxChange(2)} />
                  <Avatar
                    alt="broken-link"
                    src="/assets/img/broken-link.png"
                    style={{
                      marginTop: "0.3rem",
                      width: "40px",
                      height: "40px",
                    }}
                  />
                  <label
                    style={{
                      marginTop: "0.3rem",
                      fontSize: "0.8rem",
                      marginLeft: "0.3rem",
                    }}
                  >
                    สถานะขาดการเชื่อมต่อเกิน 1 ชั่วโมง
                  </label>
                </Stack>
              </FormControl>
            </Grid>
          </Grid>
          <Grid item xl={4}>
            <Grid>
              <Card>
                <CardContent>
                  <GoogleMap
                    mapContainerStyle={{
                      width: "auto",
                      height: "31rem",
                    }}
                    zoom={soom}
                    center={mapCenter}
                    mapContainerClassName="map-container"
                  >
                    {/* ห้ามลบ */}
                    {filterMap?.map((position, index) => {
                      const validPosition: google.maps.LatLngLiteral = {
                        lat: position.lat ?? 0,
                        lng: position.lng ?? 0,
                      };

                      let markerOptions;
                      const currentHour = new Date().getHours();
                      if (position.datetime && (new Date().getTime() - new Date(position.datetime).getTime()) / 3600000 <= 1) {
                        if (position.datetime && (new Date().getTime() - new Date(position.datetime).getTime()) / 3600000 <= 1) {
                          //   if (currentHour >= 6 && currentHour < 18) {
                          //     if (position.LampStatus == "ON") {
                          //       markerOptions = lightOff;
                          //     } else if (position.LampStatus == "OFF") {
                          //       markerOptions = lightOff;
                          //     }
                          //   } else {
                          //     if (position.LampStatus == "ON") {
                          //       markerOptions = lightOn;
                          //     } else if (position.LampStatus == "OFF") {
                          //       markerOptions = lightOff;
                          //     }
                          //   }
                          // } else {
                          //   markerOptions = lightOff;
                          // }
                          if (position.LampStatus == "ON") {
                            markerOptions = lightOn;
                          } else if (position.LampStatus == "OFF") {
                            markerOptions = lightOff;
                          }
                        }
                      } else if (position.datetime === null && position.LampStatus === null) {
                        markerOptions = markerOptionsOff;
                      } else {
                        markerOptions = markerOptionsOff;
                      }

                      return (
                        <Marker
                          title={`เลขเสา ${position.device_id} โครงการ ${position.project_id} \nสถานที่ตั้ง ${position.address}`}
                          key={index}
                          position={validPosition}
                          options={markerOptions}
                          // onClick={() => {
                          //   Router.push(`manage_lamp/${position.lamp_id}`);
                          // }}
                        />
                      );
                    })}
                  </GoogleMap>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
          <Box marginTop={2}>
            <Card>
              <Grid container>
                <Grid item xs={12} sm={12} md={2} xl={2}>
                  <ImageList
                    sx={{
                      width: "100%",
                      display: "flex",
                      justifyContent: "center",
                    }}
                  >
                    <ImageListItem>
                      <img src={`/assets/img/frame.png`} srcSet={`/assets/img/frame.png`} loading="lazy" />
                    </ImageListItem>
                  </ImageList>
                </Grid>

                <Grid item xs={12} sm={12} md={10} xl={10} marginTop={2}>
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      height: "100%",
                    }}
                  >
                    <Typography variant="h5" sx={{ marginBottom: "0.5rem" }}>
                      <Button variant="outlined" onClick={handleClickSrc}>
                        คลิกที่นี่
                      </Button>
                    </Typography>
                    <Typography variant="subtitle1" sx={{ marginBottom: "0.5rem" }}>
                      ศูนย์รับเรื่องร้องเรียน โครงการเสาไฟระบบเสาไฟอัจฉริยะ
                    </Typography>
                    <Typography variant="subtitle1">องค์การบริหารส่วนจังหวัดนครราชสีมา</Typography>
                  </Box>
                </Grid>
              </Grid>
            </Card>
          </Box>
        </Box>
      </Paperbase>
    </>
  );
}
