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
import { GoogleMap, useLoadScript, Marker, InfoWindow } from "@react-google-maps/api";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import InputLabel from "@mui/material/InputLabel";
import FormControl from "@mui/material/FormControl";
import MenuItem from "@mui/material/MenuItem";
import Avatar from "@mui/material/Avatar";
import Stack from "@mui/material/Stack";
import Checkbox from "@mui/material/Checkbox";
import Typography from "@mui/material/Typography";
import { makeStyles } from "@mui/styles";
import StatusOnOff from "@/component/data_pubic/status_on_off";
import ConnectStatus from "@/component/data_pubic/connect_status";
import DisConection from "@/component/data_pubic/disconnection";
import DisconnectRange from "@/component/data_pubic/disconnect_range";
import DisconnectGateway from "@/component/data_pubic/disconnect_gateway";
import TomorrowWidget from "@/component/data_pubic/tomorrow_widget";
import LampInformation from "@/component/data_pubic/lamp_information";

interface Project {
  id?: string | undefined;
  project_id?: string | undefined;
  project_name?: string | undefined;
  address?: string | undefined;
  contract?: string | undefined;
  gateway_id?: string | undefined;
  phase?: string | undefined;
  company_id?: string | undefined;
  company_name?: string | undefined;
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
  project_num?: string | undefined;
  company_id?: string | undefined;
  company_name?: string | undefined;
  contract?: string | undefined;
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

const useStyles = makeStyles({
  clickableGrid: {
    cursor: "pointer",
  },
});

export default function Home() {
  const session = useSession();
  const processedMaps: string[] = [];
  const checkMap: string[] = [];
  const [projectNum, setProjectNum] = useState<Project[]>([]);
  const [multiMap, setMultiMap] = useState<Maps[]>([]);
  const [filterMap, setFilterMap] = useState<Maps[]>([]);
  const [gateway, setGateway] = useState<Maps[]>([]);
  const [project, setProject] = useState<Maps[]>([]);
  const [company, setCompany] = useState<Maps[]>([]);
  const [contract, setContract] = useState<Maps[]>([]);
  const [maps, setMaps] = React.useState<string>("");
  const [selectCompany, setSelectCompany] = React.useState<string>("");
  const [selectContract, setSelectContract] = React.useState<string>("");
  const [checked, setChecked] = useState<boolean[]>([false, false, false]);
  const [mapCenter, setMapCenter] = useState({
    lat: 14.975419,
    lng: 102.082903,
  });
  const [selectedMarker, setSelectedMarker] = useState<Maps | null>(null);
  const [selectedGatewayId, setSelectedGatewayId] = useState<string>("");
  const [divStyle, setDivStyle] = useState({});
  const [currentTime, setCurrentTime] = useState("");
  const classes = useStyles();
  // ห้ามลบ
  const handleChangePhase = (event: SelectChangeEvent<string>): void => {
    const selectedValue = event.target.value;
    setSelectedGatewayId(selectedValue);
    const filteredData = multiMap.filter((row) => {
      const isGatewayMatched = selectedValue === "" || row.phase === selectedValue;
      const currentTime = new Date().getTime();
      const rowTime = new Date(row.datetime ?? "").getTime();
      const hoursDifference = (currentTime - rowTime) / 3600000;

      //   const isDeviceStatusMatched =
      //     (!checked[0] && !checked[1] && !checked[2]) ||
      //     (checked[0] && hoursDifference <= 1 && row.LampStatus === "ON") ||
      //     (checked[1] && hoursDifference <= 165 && row.LampStatus === "OFF") ||
      //     (checked[2] && (hoursDifference > 168 || row.datetime === null || row.datetime === undefined));

      //   return isGatewayMatched && isDeviceStatusMatched;
      // });
      const isDeviceStatusMatched =
        (!checked[0] && !checked[1] && !checked[2]) ||
        (checked[0] && hoursDifference <= 1 && row.LampStatus === "ON") ||
        (checked[1] && hoursDifference <= 1 && row.LampStatus === "OFF") ||
        (checked[2] && (hoursDifference > 1 || row.datetime === null || row.datetime === undefined));

      return isGatewayMatched && isDeviceStatusMatched;
    });
    if (selectedValue === "") {
      setGateway(filteredData);
    }
    setFilterMap(filteredData);
    setProject(filteredData);
    setCompany(filteredData);
    setContract(filteredData);
    setMaps("");
    setSelectCompany("");
    setSelectContract("");
    if (filteredData.length > 0) {
      setMapCenter({
        lat: filteredData[0].lat ?? 0,
        lng: filteredData[0].lng ?? 0,
      });
    } else {
      setMapCenter({ lat: 14.975419, lng: 102.082903 });
    }
  };

  const handleChangeProjectNumber = (event: SelectChangeEvent<string>): void => {
    const selectedValue = event.target.value;
    setMaps(selectedValue);

    const filteredData = project.filter((row) => {
      const isProjectMatched = selectedValue === "" || row.project_id === selectedValue;
      const currentTime = new Date().getTime();
      const rowTime = new Date(row.datetime ?? "").getTime();
      const hoursDifference = (currentTime - rowTime) / 3600000;

      //   const isDeviceStatusMatched =
      //     (!checked[0] && !checked[1] && !checked[2]) ||
      //     (checked[0] && hoursDifference <= 1 && row.LampStatus === "ON") ||
      //     (checked[1] && hoursDifference <= 165 && row.LampStatus === "OFF") ||
      //     (checked[2] && (hoursDifference > 168 || row.datetime === null || row.datetime === undefined));

      //   return isProjectMatched && isDeviceStatusMatched;
      // });
      const isDeviceStatusMatched =
        (!checked[0] && !checked[1] && !checked[2]) ||
        (checked[0] && hoursDifference <= 1 && row.LampStatus === "ON") ||
        (checked[1] && hoursDifference <= 1 && row.LampStatus === "OFF") ||
        (checked[2] && (hoursDifference > 1 || row.datetime === null || row.datetime === undefined));

      return isProjectMatched && isDeviceStatusMatched;
    });
    if (selectedValue === "") {
      const filteredPhase = multiMap.filter((row) => {
        // const isGatewayMatched = selectedValue === "" && row.phase === selectedGatewayId;
        let isGatewayMatched;
        if (!selectCompany && !selectedGatewayId) {
          isGatewayMatched = true;
        } else if (selectedGatewayId && !selectCompany) {
          isGatewayMatched = row.phase === selectedGatewayId;
        } else {
          isGatewayMatched = row.company_name === selectCompany;
        }

        const currentTime = new Date().getTime();
        const rowTime = new Date(row.datetime ?? "").getTime();
        const hoursDifference = (currentTime - rowTime) / 3600000;

        //   const isDeviceStatusMatched =
        //     (!checked[0] && !checked[1] && !checked[2]) ||
        //     (checked[0] && hoursDifference <= 1 && row.LampStatus === "ON") ||
        //     (checked[1] && hoursDifference <= 165 && row.LampStatus === "OFF") ||
        //     (checked[2] && (hoursDifference > 168 || row.datetime === null || row.datetime === undefined));

        //   return isGatewayMatched && isDeviceStatusMatched;
        // });
        const isDeviceStatusMatched =
          (!checked[0] && !checked[1] && !checked[2]) ||
          (checked[0] && hoursDifference <= 1 && row.LampStatus === "ON") ||
          (checked[1] && hoursDifference <= 1 && row.LampStatus === "OFF") ||
          (checked[2] && (hoursDifference > 1 || row.datetime === null || row.datetime === undefined));

        return isGatewayMatched && isDeviceStatusMatched;
      });
      setFilterMap(filteredPhase);
      setSelectContract("");
      // setCompany(filteredPhase);
    } else {
      setFilterMap(filteredData);
      // setCompany(filteredData);
    }
    // setFilterMap(filteredData);
    // setCompany(filteredData);
    setContract(filteredData);
    if (filteredData.length > 0) {
      setMapCenter({
        lat: filteredData[0].lat ?? 0,
        lng: filteredData[0].lng ?? 0,
      });
    } else {
      setMapCenter({ lat: 14.975419, lng: 102.082903 });
    }
  };

  const handleChangeCompany = (event: SelectChangeEvent<string>): void => {
    const selectedValue = event.target.value;
    setSelectCompany(selectedValue);
    const filteredData = multiMap.filter((row) => {
      let isProjectMatched;
      if (!selectedGatewayId) {
        isProjectMatched = selectedValue === "" || row.company_name === selectedValue;
      } else {
        isProjectMatched = selectedValue === "" || (row.phase === selectedGatewayId && row.company_name === selectedValue);
      }
      const currentTime = new Date().getTime();
      const rowTime = new Date(row.datetime ?? "").getTime();
      const hoursDifference = (currentTime - rowTime) / 3600000;

      const isDeviceStatusMatched =
        (!checked[0] && !checked[1] && !checked[2]) ||
        (checked[0] && hoursDifference <= 1 && row.LampStatus === "ON") ||
        (checked[1] && hoursDifference <= 1 && row.LampStatus === "OFF") ||
        (checked[2] && (hoursDifference > 1 || row.datetime === null || row.datetime === undefined));

      return isProjectMatched && isDeviceStatusMatched;
    });

    if (selectedValue === "") {
      const filteredPhase = multiMap.filter((row) => {
        // const isGatewayMatched = selectedValue === "" && row.phase === selectedGatewayId;
        let isGatewayMatched;
        if (!selectedGatewayId) {
          isGatewayMatched = selectedValue === "" || row.company_name === selectedValue;
        } else {
          isGatewayMatched = selectedValue === "" && row.phase === selectedGatewayId;
        }
        const currentTime = new Date().getTime();
        const rowTime = new Date(row.datetime ?? "").getTime();
        const hoursDifference = (currentTime - rowTime) / 3600000;

        const isDeviceStatusMatched =
          (!checked[0] && !checked[1] && !checked[2]) ||
          (checked[0] && hoursDifference <= 1 && row.LampStatus === "ON") ||
          (checked[1] && hoursDifference <= 1 && row.LampStatus === "OFF") ||
          (checked[2] && (hoursDifference > 1 || row.datetime === null || row.datetime === undefined));

        return isGatewayMatched && isDeviceStatusMatched;
      });
      setFilterMap(filteredPhase);
      setCompany(filteredPhase);
    } else {
      setProject(filteredData);
      setFilterMap(filteredData);
    }

    // setCompany(filteredData)
    setContract(filteredData);
    setMaps("");
    setSelectContract("");
    if (filteredData.length > 0) {
      setMapCenter({
        lat: filteredData[0].lat ?? 0,
        lng: filteredData[0].lng ?? 0,
      });
    } else {
      setMapCenter({ lat: 14.975419, lng: 102.082903 });
    }
  };
  const handleChangeContract = (event: SelectChangeEvent<string>): void => {
    const selectedValue = event.target.value;
    setSelectContract(selectedValue);
    const filteredData = multiMap.filter((row) => {
      let isProjectMatched;
      if (!selectCompany) {
        isProjectMatched = selectedValue === "" || row.contract === selectedValue;
      } else {
        isProjectMatched = selectedValue === "" || (row.company_name === selectCompany && row.contract === selectedValue);
      }
      const currentTime = new Date().getTime();
      const rowTime = new Date(row.datetime ?? "").getTime();
      const hoursDifference = (currentTime - rowTime) / 3600000;

      const isDeviceStatusMatched =
        (!checked[0] && !checked[1] && !checked[2]) ||
        (checked[0] && hoursDifference <= 1 && row.LampStatus === "ON") ||
        (checked[1] && hoursDifference <= 1 && row.LampStatus === "OFF") ||
        (checked[2] && (hoursDifference > 1 || row.datetime === null || row.datetime === undefined));

      return isProjectMatched && isDeviceStatusMatched;
    });
    if (selectedValue === "") {
      const filteredPhase = multiMap.filter((row) => {
        // const isGatewayMatched = selectedValue === "" && row.phase === selectedGatewayId;
        let isGatewayMatched;
        if (!selectCompany && !selectedGatewayId) {
          isGatewayMatched = true;
        } else if (selectedGatewayId) {
          isGatewayMatched = row.phase === selectedGatewayId;
        } else {
          isGatewayMatched = row.company_name === selectCompany;
        }
        const currentTime = new Date().getTime();
        const rowTime = new Date(row.datetime ?? "").getTime();
        const hoursDifference = (currentTime - rowTime) / 3600000;

        const isDeviceStatusMatched =
          (!checked[0] && !checked[1] && !checked[2]) ||
          (checked[0] && hoursDifference <= 1 && row.LampStatus === "ON") ||
          (checked[1] && hoursDifference <= 1 && row.LampStatus === "OFF") ||
          (checked[2] && (hoursDifference > 1 || row.datetime === null || row.datetime === undefined));

        return isGatewayMatched && isDeviceStatusMatched;
      });
      setFilterMap(filteredPhase);
      setMaps("");
    } else {
      setFilterMap(filteredData);
      // setCompany(filteredData);
    }
    // setFilterMap(filteredData);
    // setCompany(filteredData);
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

        const isDeviceStatusMatched =
          (!newChecked[0] && !newChecked[1] && !newChecked[2]) ||
          (newChecked[0] && hoursDifference <= 1 && row.LampStatus === "ON") ||
          (newChecked[1] && hoursDifference <= 1 && row.LampStatus === "OFF") ||
          (newChecked[2] && (hoursDifference > 1 || row.datetime === null || row.datetime === undefined));
        return isProjectMatched && isDeviceStatusMatched;
      });

    if (selectedGatewayId || selectCompany || selectContract) {
      setFilterMap(filterData(project));
    } else {
      setFilterMap(filterData(multiMap));
    }
  };
  const validFilterMap = filterMap.filter((position) => position.lat !== undefined);

  const center: google.maps.LatLngLiteral =
    validFilterMap.length > 0 ? { lat: validFilterMap[0].lat!, lng: validFilterMap[0].lng! } : { lat: 14.975419, lng: 102.082903 };

  const fetchdetail = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/lamp_data_left`);
    const json = await res.json();
    
    const res_project = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/project`);
    const json_project = await res_project.json();
    // const filteredProject = json_project.filter((row: any) => row.gateway_id == "1" || row.gateway_id == "2");
    // setProjectNum(filteredProject)
    setProjectNum(json_project);
    setGateway(json_project);
    setContract(json_project);
    setCompany(json_project);
    setMultiMap(json);
  };
  useEffect(() => {
    const hasReloaded = localStorage.getItem("hasReloaded");
    if (session.status === "unauthenticated") {
      Router.replace("/login");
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

  useEffect(() => {
    const updateDimensions = () => {
      const windowHeight = window.innerHeight;
      const windowWidth = window.innerWidth;
      setDivStyle({
        height: `${windowHeight}px`,
      });
    };
    window.addEventListener("resize", updateDimensions);
    updateDimensions();
    return () => {
      window.removeEventListener("resize", updateDimensions);
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const date = new Date();
      const formattedTime = `${date.getDate().toString().padStart(2, "0")}-${(date.getMonth() + 1)
        .toString()
        .padStart(2, "0")}-${date.getFullYear()}  ${date.getHours()}:${date.getMinutes()}:${date.getSeconds()}`;
      setCurrentTime(formattedTime);
    }, 1000);

    return () => {
      clearInterval(interval);
    };
  }, []);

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

  const handleMarkerClick = (marker: any) => {
    setSelectedMarker(marker);
  };

  const uniqueGatewayIds = Array.from(new Set(gateway.map((row) => row.phase))).sort((a: any, b: any) => a - b);
  const uniqueProjectIds = Array.from(new Set(project.map((row) => row.project_id))).sort((a: any, b: any) => a - b);
  const uniqueCompany = Array.from(new Set(company.map((row) => row.company_name))).sort((a: any, b: any) => a - b);
  const uniqueContract = Array.from(new Set(contract.map((row) => row.contract))).sort((a: any, b: any) => a - b);

  return (
    <Paperbase>
      <Box>
        <p>สถานะล่าสุด</p>
        <Grid
          container
          spacing={{ xs: 1, md: 2 }}
          columns={{ xs: 1, sm: 6, md: 12 }}
          // sx={{ height: window.innerWidth < 960 ? "auto" : "100vh" }}
        >
          <Grid item container spacing={0} xs={12} sm={12} md={7} xl={7} style={{ height: "100%" }}>
            <Grid item xs={12}>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={6} xl={6}>
                  <SolarProject title="โครงการ" selectedPhase={selectedGatewayId} />
                </Grid>
                <Grid item xs={12} sm={6} md={6} xl={6}>
                  <SolarCount title="จำนวนทั้งหมด" selectedPhase={selectedGatewayId} />
                </Grid>
                <Grid item xs={12} sm={12} md={6} xl={6}>
                  <ConnectStatus title="สถานะการเชื่อมต่อ" selectedPhase={selectedGatewayId} lampData={filterMap}/>
                </Grid>
                <Grid item xs={12} sm={12} md={6} xl={6}>
                  <StatusOnOff title="สถานะการเปิด / ปิด ไฟ" selectedPhase={selectedGatewayId} lampData={filterMap}/>
                </Grid>
                <Grid
                  item
                  xs={12}
                  sm={12}
                  md={6}
                  xl={6}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "stretch",
                    height: "100%",
                  }}
                >
                  <DisconnectRange title="การขาดการเชื่อมต่อของโคมไฟ" selectedPhase={selectedGatewayId} lampData={filterMap}/>
                  {/* <DisConection title="สถานะการเชื่อมต่อ" selectedPhase={selectedGatewayId} /> */}
                </Grid>
                <Grid
                  item
                  xs={12}
                  sm={12}
                  md={6}
                  xl={6}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "stretch",
                  }}
                >
                  <DisconnectGateway title="การขาดการเชื่อมต่อของ Gateway" selectedPhase={selectedGatewayId} lampData={filterMap}/>
                  {/* <DisConection title="สถานะการเชื่อมต่อ" selectedPhase={selectedGatewayId} /> */}
                  {/* <LampInformation /> */}
                </Grid>
              </Grid>
            </Grid>
          </Grid>

          <Grid item xs={1} sm={12} md={5}>
            <Card
              style={{
                height: "71vh",
              }}
            >
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <Typography variant="body2" gutterBottom sx={{ margin: "10px" }}>
                    ตำแหน่งที่ตั้งเสาไฟ
                  </Typography>
                  <Stack direction="row" alignItems="center">
                    <Checkbox checked={checked[0]} onChange={handleCheckboxChange(0)} value="1" />

                    <Avatar
                      alt="on"
                      src="/assets/img/idea.png"
                      style={{
                        marginTop: "0.3rem",
                        width: "24px",
                        height: "24px",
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
                  <Stack direction="row" alignItems="center">
                    <Checkbox checked={checked[1]} value="0" onChange={handleCheckboxChange(1)} />
                    <Avatar
                      alt="on"
                      src="/assets/img/turn-off.png"
                      style={{
                        marginTop: "0.3rem",
                        width: "24px",
                        height: "24px",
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
                  <Stack direction="row" alignItems="center">
                    <Checkbox checked={checked[2]} value="0" onChange={handleCheckboxChange(2)} />
                    <Avatar
                      alt="broken-link"
                      src="/assets/img/broken-link.png"
                      style={{
                        marginTop: "0.3rem",
                        width: "24px",
                        height: "24px",
                      }}
                    />
                    <label
                      style={{
                        marginTop: "0.3rem",
                        fontSize: "0.8rem",
                        marginLeft: "0.3rem",
                      }}
                    >
                      {/* ขาดการเชื่อมต่อเกิน 1 สัปดาห์ */}
                      ขาดการเชื่อมต่อเกิน 1 ชั่วโมง
                    </label>
                  </Stack>
                </Grid>
                <Grid item xs={12} md={8}>
                  <Stack spacing={2}>
                    <Grid container spacing={2}>
                      <Grid item xs={6} md={6}>
                        <FormControl
                          sx={{
                            mt: 1,
                            ml: 1,
                            width: "100%",
                            "@media (max-width: 200px)": {
                              width: "auto",
                            },
                          }}
                          size="small"
                        >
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
                            value={selectedGatewayId}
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
                      </Grid>
                      <Grid item xs={6} md={6}>
                        <FormControl
                          sx={{
                            mt: 1,
                            width: "100%",
                            "@media (max-width: 200px)": {
                              width: "auto",
                            },
                          }}
                          size="small"
                        >
                          <InputLabel
                            id="demo-simple-select-autowidth-label"
                            sx={{
                              fontSize: { xs: "0.5rem", sm: "1rem" },
                              marginBottom: { xs: "4px", sm: "8px" },
                            }}
                          >
                            เลือกโครงการ
                          </InputLabel>
                          {/* <Autocomplete
                      disablePortal
                      id="combo-box-demo"
                      options={uniqueProjectIds}
                      value={maps} 
                      onChange={(event, newValue) =>
                        handleChangeProjectNumber(newValue as string)
                      }
                      sx={{ width: "90%" }}
                      renderInput={(params) => (
                        <TextField {...params} label="Movie" />
                      )}
                    /> */}

                          <Select
                            labelId="demo-simple-select-standard-label"
                            id="demo-simple-select-standard"
                            value={maps}
                            onChange={handleChangeProjectNumber}
                            label="หมายเลขโครงการ"
                            style={{ width: "90%" }}
                          >
                            <MenuItem value="">
                              <em>ทั้งหมด</em>
                            </MenuItem>
                            {uniqueProjectIds.map((project_id) => (
                              <MenuItem key={project_id} value={project_id}>
                                {project_id}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={6} md={6}>
                        <FormControl
                          sx={{
                            // mt: 1,
                            ml: 1,
                            width: "100%",
                            "@media (max-width: 200px)": {
                              width: "auto",
                            },
                          }}
                          size="small"
                        >
                          <InputLabel
                            id="demo-simple-select-autowidth-label"
                            sx={{
                              fontSize: { xs: "0.5rem", sm: "1rem" },
                              marginBottom: { xs: "4px", sm: "8px" },
                            }}
                          >
                            บริษัท
                          </InputLabel>
                          <Select
                            labelId="demo-simple-select-standard-label"
                            id="demo-simple-select-standard"
                            value={selectCompany}
                            onChange={handleChangeCompany}
                            label="เลือกบริษัท"
                            style={{ width: "100%" }}
                          >
                            <MenuItem value="">
                              <em>ทั้งหมด</em>
                            </MenuItem>
                            {uniqueCompany.map((company) => (
                              <MenuItem key={company} value={company}>
                                {company}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={6} md={6}>
                        <FormControl
                          sx={{
                            // mt: 1,
                            width: "100%",
                            "@media (max-width: 200px)": {
                              width: "auto",
                            },
                          }}
                          size="small"
                        >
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
                            value={selectContract}
                            onChange={handleChangeContract}
                            label="หมายเลขโครงการ"
                            style={{ width: "90%" }}
                          >
                            <MenuItem value="">
                              <em>ทั้งหมด</em>
                            </MenuItem>
                            {uniqueContract.map((contract) => (
                              <MenuItem key={contract} value={contract}>
                                {contract}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Grid>
                    </Grid>
                  </Stack>
                </Grid>
              </Grid>

              <Grid style={{ height: "100%" }}>
                <CardContent style={{ width: "100%", height: "100%" }}>
                  <GoogleMap
                    mapContainerStyle={{
                      width: "100%",
                      height: "76%",
                    }}
                    zoom={8.5}
                    center={mapCenter}
                    mapContainerClassName="map-container"
                  >
                    {filterMap?.map((position, index) => {
                      const validPosition: google.maps.LatLngLiteral = {
                        lat: position.lat ?? 0,
                        lng: position.lng ?? 0,
                      };

                      let markerOptions;
                      const currentHour = new Date().getHours();
                      // if (position.datetime && (new Date().getTime() - new Date(position.datetime).getTime()) / 3600000 <= 168) {
                      //   if (position.datetime && (new Date().getTime() - new Date(position.datetime).getTime()) / 3600000 <= 168) {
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

                      // if (
                      //   position.datetime &&
                      //   (new Date().getTime() -
                      //     new Date(position.datetime).getTime()) /
                      //     3600000 <
                      //     1
                      // ) {
                      //   if(
                      //     position.datetime &&
                      //     (new Date().getTime() -
                      //       new Date(position.datetime).getTime()) /
                      //       3600000 <
                      //       1
                      //   ){
                      //     if (position.LampStatus === "ON") {
                      //       markerOptions = lightOn
                      //     } else if (position.LampStatus === "OFF") {
                      //       markerOptions = lightOff
                      //     }
                      //   }
                      //   else {
                      //     markerOptions = lightOff
                      //   }
                      // } else if (
                      //   position.datetime === null &&
                      //   position.LampStatus === null
                      // ) {
                      //   markerOptions = markerOptionsOff
                      // } else {
                      //   markerOptions = markerOptionsOff
                      // }

                      return (
                        <Marker
                          title={`เลขเสา ${position.device_id} โครงการ ${position.project_id} \nสถานที่ตั้ง ${position.address}`}
                          key={index}
                          position={validPosition}
                          options={markerOptions}
                          onClick={() => {
                            Router.push(`manage_lamp/${position.lamp_id}?project=${position.project_num}`);
                          }}
                        />
                      );
                    })}
                  </GoogleMap>
                </CardContent>
              </Grid>
            </Card>
            {/* <Card sx={{ marginTop: "14px" }}>
              <Grid item xs={12} md={12}>
                <TomorrowWidget />
              </Grid>
            </Card> */}
          </Grid>
        </Grid>
      </Box>
    </Paperbase>
  );
}
