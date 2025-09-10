import React from "react";
import Paperbase from "@/component/layout";
import { useState, useMemo, useEffect } from "react";
import { useSession } from "next-auth/react";
import Router from "next/router";
import Swal from "sweetalert2";

import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { TextField, Autocomplete } from "@mui/material";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import FormControl from "@mui/material/FormControl";
import InputLabel from "@mui/material/InputLabel";
import SendIcon from "@mui/icons-material/Send";
import Breadcrum from "@/component/layout/Breadcrum";
import Grid from "@mui/material/Grid";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";

interface Device {
  project_id?: string;
  device_id?: string;
  device_topic?: string;
  device_type_id?: string;
  device_district?: string;
  device_lat?: string;
  device_lng?: string;
  device_status?: boolean;
  power_status?: boolean;
  device_img?: string;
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
  const arr = ["เพิ่มจัดการเสาไฟ"];
  const session = useSession();
  const [projectNum, setProjectNum] = React.useState<string>("");
  const [dataProject, setDataProject] = useState<Project[]>([]);
  const [deviceStart, setDeviceStart] = useState<number>(0);
  const [deviceEnd, setDeviceEnd] = useState<number>(0);
  const [data, setData] = useState<Device | null>({
    project_id: "",
    device_id: "",
    device_topic: "",
    device_type_id: "",
    device_district: "",
    device_lat: "",
    device_lng: "",
    device_status: false,
    power_status: false,
    device_img: "",
  });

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

  const handleDeviceChange = (e: SelectChangeEvent<string>) => {
    const selectedValue = e.target.value;
    setProjectNum(selectedValue);
    setData({ ...data, project_id: selectedValue });
  };

  //   const confirmsubmit: React.FormEventHandler<HTMLFormElement> = async (event) => {
  //     event.preventDefault();
  //     try {
  //       const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/multi-device`, {
  //         method: "POST",
  //         body: JSON.stringify(data),
  //         headers: {
  //           "Access-Control-Allow-Origin": "*",
  //           "Content-Type": "application/json",
  //         },
  //       });

  //       if (res.ok) {
  //         Swal.fire({ title: "เพิ่มข้อมูลสำเร็จ !", text: "", icon: "success" });
  //         window.location.href = "/lamp";
  //       } else {
  //         Swal.fire({
  //           title: "เกิดข้อผิดพลาด !",
  //           text: "มีเลขเสานี้แล้ว !",
  //           icon: "error",
  //         });
  //       }
  //     } catch (error) {
  //       console.error(error);
  //       Swal.fire({
  //         title: "เกิดข้อผิดพลาด !",
  //         text: "ไม่สามารถดำเนินการได้ !",
  //         icon: "error",
  //       });
  //     }
  //   };

  const confirmsubmit: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    Swal.fire({
      title: "กำลังเพิ่มข้อมูล...",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });
    const errors: string[] = [];
    for (let i = deviceStart; i <= deviceEnd; i++) {
      const paddedId = i.toString().padStart(4, "0");
      const device_id = `${projectNum}-${paddedId}`;

      const deviceData = {
        ...data,
        project_id: projectNum,
        device_id,
        device_lat: 12,
        device_lng: 15,
      };

      try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/device`, {
          method: "POST",
          body: JSON.stringify(deviceData),
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (!res.ok) {
          const errorText = await res.text();
          errors.push(`${device_id}: ${errorText}`);
        }
      } catch (error) {
        errors.push(`${device_id}: ไม่สามารถส่งข้อมูลได้`);
      }
    }

    if (errors.length === 0) {
      Swal.fire({ title: "เพิ่มข้อมูลสำเร็จ !", icon: "success" }).then(() => {
        window.location.href = "/lamp";
      });
    } else {
      Swal.fire({
        title: "บางรายการไม่สำเร็จ",
        html: errors.join("<br/>"),
        icon: "error",
      });
    }
  };

  const titlepage = { indexpage: "หน้าแรก", pagename: "ข้อมูลเสาไฟ", createpage: "เพิ่มข้อมูลเสาไฟ" };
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
              <Link underline="hover" color="inherit" href="/lamp">
                {titlepage.pagename}
              </Link>
              <Typography color="text.primary">{titlepage.createpage}</Typography>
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
                  ข้อมูลเสาไฟ
                </label>
              </Grid>
            </Grid>
            <Grid container sx={{ padding: "1rem" }} spacing={1}>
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
              <Grid item xs={12} md={3} sm={6}>
                <label style={{ textAlign: "left" }}>หมายเลขเสาไฟเริ่มต้น</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  required
                  id=""
                  name=""
                  onChange={(e) => setDeviceStart(Number(e.target.value))}
                />
              </Grid>
              <Grid item xs={12} md={3} sm={6}>
                <label style={{ textAlign: "left" }}>หมายเลขเสาไฟสิ้นสุด</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  required
                  id=""
                  name=""
                  onChange={(e) => setDeviceEnd(Number(e.target.value))}
                />
              </Grid>

              <Grid item xs={3}></Grid>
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
                    onClick={() => {
                      Router.push("/lamp");
                    }}
                  >
                    ยกเลิก
                  </Button>
                </Grid>
                <Grid item xs={2} md={5} sm={4}></Grid>
              </Grid>
            </Grid>
          </Card>
        </Box>
      </Paperbase>
    </>
  );
}
