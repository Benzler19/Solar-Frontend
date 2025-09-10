import React, { FormEvent } from "react";
import { useRouter } from "next/router";
import Paperbase from "@/component/layout";
import { useState, useEffect } from "react";
import Router from "next/router";
import Swal from "sweetalert2";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { TextField } from "@mui/material";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import SendIcon from "@mui/icons-material/Send";
import Breadcrum from "@/component/layout/Breadcrum";
import { useSession } from "next-auth/react";
import { GoogleMap, useLoadScript, Marker } from "@react-google-maps/api";
import Grid from "@mui/material/Grid";
import Image from "next/image";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";

interface LampData {
  id?: string | undefined;
  datetime?: string | undefined;
  createtime?: string | undefined;
  Node_ID?: string | undefined;
  Dev_ID?: string | undefined;
  Dev_Model?: string | undefined;
  Batt_Type?: string | undefined;
  BatteryTemp?: string | undefined;
  BatterySOC?: string | undefined;
  BatteryVolt?: string | undefined;
  LampVoltage?: string | undefined;
  LampCurrent?: string | undefined;
  LampPower?: string | undefined;
  LampStatus?: string | undefined;
  Brightness?: string | undefined;
  ChargeMode?: string | undefined;
  Intelligent?: string | undefined;
  Alarm?: string | undefined;
  Minimum_battery_voltage_of_the_day?: string | undefined;
  Maximum_battery_voltage_of_the_day?: string | undefined;
  Maximum_charg_current_of_the_day?: string | undefined;
  Maximum_discharg_current_of_the_day?: string | undefined;
  Charging_AH_of_the_day?: string | undefined;
  Disharging_AH_of_the_day?: string | undefined;
  Generated_energy_of_day?: string | undefined;
  Used_energy_of_day?: string | undefined;
  Run_days?: string | undefined;
  CumulativeGeneration?: string | undefined;
  ElectricityConsumption?: string | undefined;
  LightControlDelay?: string | undefined;
  LightControlVoltage?: string | undefined;
  SerialRead?: string | undefined;
  minnute_time?: number | any;
}

interface Project {
  id?: string | undefined;
  Node_ID?: string | undefined;
  project_name?: string | undefined;
  address?: string | undefined;
  contract?: string | undefined;
  gateway_id?: string | undefined;
}

export default function Update() {
  const [showPassword, setShowPassword] = React.useState(false);
  const [projectNum, setProjectNum] = React.useState<string>("");
  const [dataProject, setDataProject] = useState<Project[]>([]);
  const [timeDiff, setTimeDiff] = useState<string>("");
  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  const [open, setOpen] = React.useState(false);
  const arr = ["จัดการเสาไฟ"];
  const session = useSession();
  const id = useRouter();
  const uuid = id.query.id;
  const project = id.query.project ? id.query.project : "";

  const [data, setData] = useState<LampData | null>({
    Node_ID: "",
    Dev_ID: "",
    LampStatus: "",
    Brightness: "",
    minnute_time: 0,
  });

  const fetchdata = async () => {
    const get_res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/lamp_data/${uuid}`);
    const json = await get_res.json();

    setData(json);

    const res_project = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/project`);
    const json_project = await res_project.json();
    setDataProject(json_project);
  };

  useEffect(() => {
    fetchdata();
  }, [uuid]);

  useEffect(() => {
    if (data?.datetime) {
      const pastTime = new Date(data.datetime);
      const now = new Date();
      const diffInSeconds = Math.floor((now.getTime() - pastTime.getTime()) / 1000);

      const days = Math.floor(diffInSeconds / (24 * 3600));
      const hours = Math.floor((diffInSeconds % (24 * 3600)) / 3600);
      const minutes = Math.floor((diffInSeconds % 3600) / 60);

      setTimeDiff(`${days} วัน ${hours} ชั่วโมง ${minutes} นาที`);
    }
  }, [data?.datetime]);

  const confirmsubmit = async (e: FormEvent) => {
    e.preventDefault();

    // console.log(data)
    const frmdata = {
      device: [{ data }],
    };
    localStorage.setItem("hasReloaded", "false");
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/mqtt/state`, {
      method: "POST",
      body: JSON.stringify(frmdata),
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/json",
      },
    });
    if (res) {
      Swal.fire({ title: "แก้ไขข้อมูลสำเร็จ !", text: "", icon: "success" });
      // Router.push(`/manage_lamp`);
    } else {
      Swal.fire({
        title: "เกิดข้อผิดพลาด !",
        text: "ไม่สามารถดำเนินการได้ !",
        icon: "error",
      });
    }
  };

  const handleDeviceChange = (e: SelectChangeEvent<string>) => {
    const selectedValue = e.target.value;
    setProjectNum(selectedValue);
    setData({ ...data, Node_ID: selectedValue });
  };

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
  });

  if (!isLoaded) return <div>Loading...</div>;

  const markerOptionsOn = {
    icon: {
      url: "/assets/img/on.png",
      scaledSize: new window.google.maps.Size(50, 50),
    },
    iconSize: new window.google.maps.Size(50, 50),
  };

  const markerOptionsOff = {
    icon: {
      url: "/assets/img/off.png",
      scaledSize: new window.google.maps.Size(50, 50),
    },
    iconSize: new window.google.maps.Size(50, 50),
  };

  const titlepage = {
    indexpage: "หน้าแรก",
    pagename: "จัดการเสาไฟ",
    editpage: "จัดการข้อมูลเสาไฟ",
  };

  return (
    <>
      <Paperbase>
        <Card sx={{ marginBottom: 2 }}>
          <CardContent>
            {/* <h4>เพิ่มผู้ใช้งาน</h4> */}
            {/* <Breadcrum title={arr}></Breadcrum> */}
            <Breadcrumbs aria-label="breadcrumb">
              <Link underline="hover" color="inherit" href="/">
                {titlepage.indexpage}
              </Link>
              <Link underline="hover" color="inherit" href="/manage_lamp">
                {titlepage.pagename}
              </Link>
              <Typography color="text.primary">{titlepage.editpage}</Typography>
            </Breadcrumbs>
          </CardContent>
        </Card>
        <Box component="form" onSubmit={confirmsubmit}>
          <Card style={{ marginTop: "1rem" }}>
            <Grid sx={{ padding: "1rem", fontSize: "20px", marginTop: "1rem" }} container spacing={1}>
              {/* <Grid item xs={1}>
                <Grid sx={{ padding: "3rem" }} container spacing={1}>
                  <Grid item xs={12}></Grid>
                </Grid>
              </Grid> */}
              <Grid item xs={12} md={12} sm={12}>
                <p style={{ display: "flex", justifyContent: "center", alignItems: "center", fontWeight: "bold", color: "red"}}>เวลาที่สื่อสารล่าสุด {data?.datetime}</p>
                <p style={{ display: "flex", justifyContent: "center", alignItems: "center", fontWeight: "bold", color: "red"}}>ระยะเวลาที่ขาดการเชื่อมต่อ {timeDiff}</p>
              </Grid>
              <Grid item xs={12} md={1.5} sm={1.5}></Grid>
              <Grid item xs={12} md={3} sm={3}>
                <label style={{ textAlign: "left" }}>สถานะเสาไฟ</label>
                <Select
                  labelId="demo-simple-select-standard-label"
                  id="demo-simple-select-standard"
                  value={data?.LampStatus}
                  onChange={(e: SelectChangeEvent) => {
                    const newValue = e.target.value;
                    setData((prevData) => ({
                      ...prevData,
                      LampStatus: newValue,
                      Brightness: newValue === "ON" ? "100" : "0",
                      minnute_time: newValue === "ON" ? 30 : 0,
                    }));
                  }}
                  style={{ marginTop: ".5rem", width: "100%" }}
                >
                  <MenuItem value={"ON"}>ON</MenuItem>
                  <MenuItem value={"OFF"}>OFF</MenuItem>
                </Select>
              </Grid>

              <Grid item xs={12} md={3} sm={3}>
                <label style={{ textAlign: "left" }}>ความสว่าง</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.Brightness ?? 0}
                  required
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData((prevData) => ({
                      ...prevData,
                      Brightness: e.target.value,
                    }));
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={3}>
                <label style={{ textAlign: "left" }}>Minute Time</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.minnute_time}
                  required
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, minnute_time: e.target.value });
                  }}
                />
              </Grid>
              <Grid item xs={12} md={1.5} sm={1.5}></Grid>
              <Grid container spacing={1}>
                <Grid item xs={2} md={5} sm={4}></Grid>
                <Grid item xs={4} md={1} sm={2}>
                  <Button
                    fullWidth
                    color="success"
                    type="submit"
                    variant="contained"
                    // endIcon={<SendIcon />}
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
                    // onClick={() => {
                    //   Router.push("/manage_lamp");
                    // }}
                    onClick={() => Router.push(project ? `/project/${project}` : `/manage_lamp`)}
                  >
                    ยกเลิก
                  </Button>
                </Grid>
                <Grid item xs={2} md={5} sm={4}></Grid>
              </Grid>
            </Grid>
          </Card>
          <Card style={{ marginTop: "1rem" }}>
            <Grid sx={{ paddingTop: "1rem" }} container spacing={1}>
              <Grid item xs={12}>
                <label
                  style={{
                    marginTop: "1rem",
                    marginLeft: "1rem",
                    fontSize: "20px",
                  }}
                >
                  ข้อมูลเสาไฟ
                </label>
              </Grid>
            </Grid>

            <Grid container sx={{ padding: "1rem" }} spacing={1}>
              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>เวลาที่เก็บข้อมูล</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.datetime}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, datetime: e.target.value });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>เวลาที่สร้างข้อมูล</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.createtime}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, createtime: e.target.value });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>หมายเลขโครงการ</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.Node_ID}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, Node_ID: e.target.value });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>หมายเลขเสาไฟ</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.Dev_ID}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, Dev_ID: e.target.value });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>รุ่น Controller</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.Dev_Model}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, Dev_Model: e.target.value });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>ประเภทแบตเตอรี่</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.Batt_Type}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, Batt_Type: e.target.value });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>Operating Days</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.Run_days}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, Run_days: e.target.value });
                  }}
                />
              </Grid>

              <hr
                style={{
                  width: "100%",
                  borderTop: "3px solid rgb(80, 80, 80)",
                  margin: "20px 10px",
                }}
              />

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>ปริมาณแบตเตอรี่ (%)</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.BatterySOC}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, BatterySOC: e.target.value });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>แรงดันแบตเตอรี่ (V)</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.BatteryVolt}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, BatteryVolt: e.target.value });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>อุณหภูมิ (°C)</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.BatteryTemp}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, BatteryTemp: e.target.value });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>แรงดันแผงโซลาร์เซลล์ (V)</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.LightControlVoltage}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, LightControlVoltage: e.target.value });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>แรงดันไฟฟ้า LED (V)</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.LampVoltage}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, LampVoltage: e.target.value });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>กระแสไฟฟ้า LED (A)</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.LampCurrent}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, LampCurrent: e.target.value });
                  }}
                />
              </Grid>
              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>กำลังไฟฟ้า LED (W)</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.LampPower}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, LampPower: e.target.value });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>Intelligent</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.Intelligent}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, Intelligent: e.target.value });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>การชาร์จแบตเตอรี่ (Ah)</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.Charging_AH_of_the_day}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, Charging_AH_of_the_day: e.target.value });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>การใช้แบตเตอรี่ (Ah)</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.Disharging_AH_of_the_day}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({
                      ...data,
                      Disharging_AH_of_the_day: e.target.value,
                    });
                  }}
                />
              </Grid>

              <hr
                style={{
                  width: "100%",
                  borderTop: "3px solid rgb(80, 80, 80)",
                  margin: "20px 10px",
                }}
              />

              {/* <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>Charge Mode</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.ChargeMode}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, ChargeMode: e.target.value });
                  }}
                />
              </Grid> */}

              {/* <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>Alarm</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.Alarm}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, Alarm: e.target.value });
                  }}
                />
              </Grid> */}

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>กระแสชาร์จสูงสุดของวัน (A)</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.Maximum_charg_current_of_the_day}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({
                      ...data,
                      Maximum_charg_current_of_the_day: e.target.value,
                    });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>กระแสไฟฟ้า LED สูงสุดของวัน (A)</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.Maximum_discharg_current_of_the_day}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({
                      ...data,
                      Maximum_discharg_current_of_the_day: e.target.value,
                    });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>แรงดันแบตเตอรี่ต่ำสุดของวัน (V)</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.Minimum_battery_voltage_of_the_day}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({
                      ...data,
                      Minimum_battery_voltage_of_the_day: e.target.value,
                    });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>แรงดันแบตเตอรี่สูงสุดของวัน (V)</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.Maximum_battery_voltage_of_the_day}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({
                      ...data,
                      Maximum_battery_voltage_of_the_day: e.target.value,
                    });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>พลังงานที่ผลิตได้ของวัน (Wh)</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.Generated_energy_of_day}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({
                      ...data,
                      Generated_energy_of_day: e.target.value,
                    });
                  }}
                />
              </Grid>

              <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>พลังงานที่ใช้ไปของวัน (Wh)</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.Used_energy_of_day}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, Used_energy_of_day: e.target.value });
                  }}
                />
              </Grid>

              {/* <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>การสะสม</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.CumulativeGeneration}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, CumulativeGeneration: e.target.value });
                  }}
                />
              </Grid> */}

              {/* <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>การใช้ไฟฟ้า (W)</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.ElectricityConsumption}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, ElectricityConsumption: e.target.value });
                  }}
                />
              </Grid> */}

              {/* <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>ความล่าช้าในการควบคุมแสง</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.LightControlDelay}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, LightControlDelay: e.target.value });
                  }}
                />
              </Grid> */}

              {/* <Grid item xs={12} md={3} sm={4}>
                <label style={{ textAlign: "left" }}>Serial Read</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.SerialRead}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, SerialRead: e.target.value });
                  }}
                />
              </Grid> */}
            </Grid>
          </Card>
        </Box>
      </Paperbase>
    </>
  );
}
