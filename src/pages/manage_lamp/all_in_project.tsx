import React, { FormEvent } from "react";
import Paperbase from "@/component/layout";
import { useState, useMemo, useEffect } from "react";
import { useSession } from "next-auth/react";
import Router from "next/router";
import Swal from "sweetalert2";

import Divider from "@mui/material/Divider";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { TextField, Autocomplete } from "@mui/material";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import Grid from "@mui/material/Grid";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
interface LampData {
  datetime?: string | undefined;
  Node_ID?: string | undefined;
  Dev_ID?: string | undefined;
  BatterySOC?: string | undefined;
  LampStatus?: string | undefined;
  device_id?: string | undefined;
  Brightness?: string | undefined;
  minnute_time?: number | any;
}
interface Project {
  id?: string | undefined;
  project_id?: string | undefined;
  project_name?: string | undefined;
  address?: string | undefined;
  contract?: string | undefined;
  gateway_id?: string | undefined;
}

export default function Create() {
  const session = useSession();
  const [projectNum, setProjectNum] = React.useState<string>("");
  const [dataProject, setDataProject] = useState<Project[]>([]);
  const [data, setData] = useState<LampData[]>([]);

  const fetchdetail = async () => {
    const res_project = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/project`);
    const json_project = await res_project.json();
    setDataProject(json_project);
  };

  useEffect(() => {
    if (session.status === "unauthenticated") {
      Router.replace("/login");
    }
    fetchdetail();
  }, [session.status]);

  // const handleDeviceChange = (e: SelectChangeEvent<string>) => {
  //   const selectedValue = e.target.value;
  //   setProjectNum(selectedValue);
  // };
  const handleDeviceChange = (_: any, newValue: { project_id: string } | null) => {
    setProjectNum(newValue ? newValue.project_id : "");
  };

  const findDevice = async () => {
    Swal.fire({
      title: "กำลังค้นหาเสาไฟ...",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/lamp_in_project/${projectNum}`);
      if (res.ok) {
        const json_data = await res.json();
        const formattedData = json_data.map((item: LampData) => ({
          ...item,
          minnute_time: item.minnute_time ?? 0,
        }));

        setData(formattedData);
        // setData(json_data);
        Swal.fire({
          title: "ค้นหาสำเร็จ !",
          allowOutsideClick: false,
          icon: "success",
          timer: 800,
        });
      }
    } catch (error) {
      console.error(error);
    }
  };

  const onSubmit = async (data: any) => {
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
      Swal.fire({ title: "แก้ไขข้อมูลสำเร็จ !", text: "", icon: "success", timer: 800 });
    } else {
      Swal.fire({
        title: "เกิดข้อผิดพลาด !",
        text: "ไม่สามารถดำเนินการได้ !",
        icon: "error",
      });
    }
  };

  const titlepage = { indexpage: "หน้าแรก", pagename: "จัดการเสาไฟ", createpage: "จัดการเสาทั้งโครงการ" };

  return (
    <>
      <Paperbase>
        <Card sx={{ marginBottom: 2 }}>
          <CardContent>
            {/* <h4>เพิ่มผู้ใช้งาน</h4> */}
            <Breadcrumbs aria-label="breadcrumb">
              <Link underline="hover" color="inherit" href="/">
                {titlepage.indexpage}
              </Link>
              <Link underline="hover" color="inherit" href="/manage_lamp">
                {titlepage.pagename}
              </Link>
              <Typography color="text.primary">{titlepage.createpage}</Typography>
            </Breadcrumbs>
          </CardContent>
        </Card>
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
                ค้นหาเสาไฟ
              </label>
            </Grid>
          </Grid>
          <Grid container sx={{ padding: "1rem" }} spacing={1}>
            <Grid item md={4.5} sm={3}></Grid>
            <Grid item xs={12} md={3} sm={6}>
              <label style={{ textAlign: "left" }}>หมายเลขโครงการ</label>
              <FormControl style={{ marginTop: ".5rem" }} fullWidth>
                {/* <Select
                  labelId="demo-simple-select-standard-label"
                  id="demo-simple-select-standard"
                  value={projectNum}
                  onChange={handleDeviceChange}
                  style={{ width: "100%" }}
                >
                  {dataProject.map((row) => (
                    <MenuItem key={row.project_id} value={row.project_id}>
                      {row.project_id}
                    </MenuItem>
                  ))}
                </Select> */}
                <Autocomplete
                  options={dataProject}
                  getOptionLabel={(option) => option.project_id || ""}
                  value={dataProject.find((item) => item.project_id === projectNum) || null}
                  onChange={(event, newValue) => {
                    setProjectNum(newValue?.project_id || "");
                  }}
                  renderInput={(params) => <TextField {...params} placeholder="เลือกหมายเลขโครงการ" />}
                  fullWidth
                />
              </FormControl>
            </Grid>
            <Grid item md={4.5} sm={3}></Grid>
          </Grid>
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
                onClick={findDevice}
                disabled={!projectNum}
              >
                ค้นหา
              </Button>
            </Grid>
            <Grid item xs={4} md={1} sm={2}>
              <Button
                fullWidth
                color="error"
                type="submit"
                variant="contained"
                sx={{ marginTop: 2, marginBottom: 2 }}
                onClick={() => {
                  Router.push("/manage_lamp");
                }}
              >
                ยกเลิก
              </Button>
            </Grid>
            <Grid item xs={2} md={5} sm={4}></Grid>
          </Grid>
        </Card>
        <>
          {data.length > 0 && (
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
              {data?.map((item, index) => (
                <React.Fragment key={item.device_id || index}>
                  <Grid container sx={{ padding: "1rem" }} spacing={1}>
                    <Grid item xs={12} md={2} sm={6}>
                      <label style={{ textAlign: "left" }}>หมายเลขเสาไฟ</label>
                      <TextField value={item.device_id} style={{ marginTop: ".5rem" }} margin="normal" fullWidth required />
                    </Grid>
                    <Grid item xs={12} md={2} sm={6}>
                      <label style={{ textAlign: "left" }}>ข้อมูลล่าสุด</label>
                      <TextField value={item.datetime} style={{ marginTop: ".5rem" }} margin="normal" fullWidth required id="" name="" />
                    </Grid>
                    <Grid item xs={12} md={2.5} sm={4}>
                      <label style={{ textAlign: "left" }}>สถานะเสาไฟ</label>
                      <Select
                        labelId="demo-simple-select-standard-label"
                        id="demo-simple-select-standard"
                        value={item?.LampStatus}
                        onChange={(e: SelectChangeEvent) => {
                          const newValue = e.target.value;
                          const newData = [...data];
                          newData[index].LampStatus = newValue;
                          newData[index].Brightness = newValue === "ON" ? "100" : "0";
                          newData[index].minnute_time = newValue === "ON" ? 30 : 0;
                          setData(newData);
                        }}
                        style={{ marginTop: ".5rem", width: "100%" }}
                      >
                        <MenuItem value={"ON"}>ON</MenuItem>
                        <MenuItem value={"OFF"}>OFF</MenuItem>
                      </Select>
                    </Grid>
                    <Grid item xs={12} md={2} sm={3}>
                      <label style={{ textAlign: "left" }}>ความสว่าง</label>
                      <TextField
                        value={item.Brightness ?? 0}
                        style={{ marginTop: ".5rem" }}
                        margin="normal"
                        fullWidth
                        required
                        id=""
                        name=""
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                          const newData = [...data];
                          newData[index].Brightness = e.target.value;
                          setData(newData);
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={2} sm={3}>
                      <label style={{ textAlign: "left" }}>Minute Time</label>
                      <TextField
                        value={item.minnute_time}
                        style={{ marginTop: ".5rem" }}
                        margin="normal"
                        fullWidth
                        required
                        id=""
                        name=""
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                          const newData = [...data];
                          newData[index].minnute_time = e.target.value;
                          setData(newData);
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={1.5} sm={2}>
                      <br />
                      <Button
                        fullWidth
                        color="success"
                        type="button"
                        variant="contained"
                        // endIcon={<SendIcon />}
                        sx={{ marginTop: 2, marginBottom: 2 }}
                        onClick={() => onSubmit(item)}
                      >
                        ยืนยัน
                      </Button>
                    </Grid>
                  </Grid>
                  {index < data.length - 1 && (
                    <Divider
                      sx={{
                        my: 2,
                        display: {
                          xs: "block",
                          sm: "block",
                          md: "none",
                        },
                      }}
                    />
                  )}
                </React.Fragment>
              ))}
            </Card>
          )}
        </>
      </Paperbase>
    </>
  );
}
