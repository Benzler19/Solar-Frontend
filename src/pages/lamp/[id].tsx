import React, { FormEvent } from "react";
import Resizer from "react-image-file-resizer";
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
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import PhotoIcon from "@mui/icons-material/Photo";

interface Device {
  project_id?: string;
  device_id?: string;
  device_topic?: string;
  device_type_id?: string;
  device_district?: string;
  device_lat?: string;
  device_lng?: string;
  device_status?: Boolean;
  power_status?: Boolean;
  device_img?: string | undefined;
  file?: File;
  img_preview?: string | undefined;
}

interface Project {
  id?: string | undefined;
  project_id?: string | undefined;
  project_name?: string | undefined;
  address?: string | undefined;
  contract?: string | undefined;
  gateway_id?: string | undefined;
}

export default function Update() {
  const [showPassword, setShowPassword] = React.useState(false);
  const [projectNum, setProjectNum] = React.useState<string>("");
  const [dataProject, setDataProject] = useState<Project[]>([]);
  const handleClickShowPassword = () => setShowPassword((show) => !show);
  const handleMouseDownPassword = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  const [open, setOpen] = React.useState(false);
  const arr = ["จัดการเสาไฟ"];
  const session = useSession();
  const id = useRouter();
  const uuid = id.query.id;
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
    img_preview: "",
  });

  const fetchdata = async () => {
    const get_res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/device/${uuid}`);
    const json = await get_res.json();
    setData(json);

    const res_project = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/project`);
    const json_project = await res_project.json();
    setDataProject(json_project);
  };

  useEffect(() => {
    fetchdata();
  }, [uuid]);
  const confirmsubmit = async (e: FormEvent) => {
    e.preventDefault();
    const formData = new FormData();
    const fileName = data?.device_img ? encodeURIComponent(data?.device_img) : null;
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/device`, {
      method: "PUT",
      body: JSON.stringify(data),
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/json",
      },
    });
    if (fileName && data?.file) {
      formData.append("file", data.file, fileName);
      const upload = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/upload/insertSingleUpload`, {
        method: "POST",
        body: formData,
      });
    }
    if (res) {
      Swal.fire({ title: "แก้ไขข้อมูลสำเร็จ !", text: "", icon: "success" });
      Router.push(`/lamp`);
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
    setData({ ...data, project_id: selectedValue });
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
    pagename: "ข้อมูลเสาไฟ",
    editpage: "จัดการข้อมูลเสาไฟ",
  };

  const resizeFile = (event: React.ChangeEvent<HTMLInputElement>): Promise<string> =>
    new Promise((resolve) => {
      const file = event.target.files && event.target.files[0];
      if (!file) {
        return;
      }
      Resizer.imageFileResizer(
        file,
        250,
        250,
        "JPEG",
        100,
        0,
        (uri) => {
          const uriString = uri instanceof Blob ? URL.createObjectURL(uri) : uri.toString();

          setData((prevData) => ({
            ...prevData,
            device_img: uriString,
          }));
          resolve(uriString);
        },
        "base64"
      );
    });
  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const newDevices = { ...data };
      const newName = data?.device_id + ".jpg";
      newDevices.device_img = newName;
      newDevices.file = e.target.files[0];
      newDevices.img_preview = URL.createObjectURL(e.target.files[0]);
      setData(newDevices);
    }
  };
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
              <Typography color="text.primary">{titlepage.editpage}</Typography>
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
                <label style={{ textAlign: "left" }}>หมายเลขเสาไฟ</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.device_id}
                  required
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, device_id: e.target.value });
                  }}
                />
              </Grid>
              <Grid item xs={12} md={3} sm={6}>
                <label style={{ textAlign: "left" }}>หมายเลขโครงการ</label>
                <Select
                  labelId="demo-simple-select-standard-label"
                  id="demo-simple-select-standard"
                  value={data?.project_id}
                  onChange={handleDeviceChange}
                  label=""
                  style={{ width: "100%", marginTop: ".5rem" }}
                >
                  {dataProject.map((row) => (
                    <MenuItem key={row.project_id} value={row.project_id}>
                      {row.project_id}
                    </MenuItem>
                  ))}
                </Select>
              </Grid>

              <Grid item xs={6} md={3} sm={6}>
                <label style={{ textAlign: "left" }}>ละติจูด</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.device_lat}
                  required
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    const lng = parseFloat(e.target.value);
                    setData({ ...data, device_lat: lng.toString() });
                  }}
                />
              </Grid>
              <Grid item xs={6} md={3} sm={6}>
                <label style={{ textAlign: "left" }}>ลองจิจูด</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.device_lng}
                  required
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    const lng = parseFloat(e.target.value);
                    setData({ ...data, device_lng: lng.toString() });
                  }}
                />
              </Grid>

              <Grid item xs={3}></Grid>
            </Grid>
          </Card>
          <Card style={{ marginTop: "1rem" }}>
            <Grid sx={{ paddingTop: "1rem" }} container spacing={2}>
              <Grid item xs={12}>
                <label
                  style={{
                    marginTop: "1rem",
                    marginLeft: "1rem",
                    fontSize: "20px",
                  }}
                >
                  ตำแหน่งเสาไฟ
                </label>
              </Grid>
            </Grid>

            <Grid sx={{ padding: "3rem" }} container spacing={2}>
              <Grid item xs={12} md={8} sm={8}>
                <GoogleMap
                  mapContainerStyle={{ width: "100%", height: "500px" }}
                  zoom={12}
                  center={{
                    lat: parseFloat(data?.device_lat ?? "0") || 0,
                    lng: parseFloat(data?.device_lng ?? "0") || 0,
                  }}
                  mapContainerClassName="map-container"
                >
                  <Marker
                    position={{
                      lat: parseFloat(data?.device_lat ?? "0") || 0,
                      lng: parseFloat(data?.device_lng ?? "0") || 0,
                    }}
                    options={markerOptionsOn}
                  />
                </GoogleMap>
              </Grid>
              <Grid item xs={12} md={4} sm={4} sx={{ justifyContent: "center", alignItems: "center" }}>
                <Button fullWidth color="primary" variant="outlined" startIcon={<CloudUploadOutlinedIcon />}>
                  <input
                    type="file"
                    accept=".png,.jpg,.jpeg"
                    onChange={(e) => handleUpload(e)}
                    style={{
                      position: "absolute",
                      top: 0,
                      right: 0,
                      bottom: 0,
                      left: 0,
                      opacity: 0,
                    }}
                  />
                  เพิ่มรูปภาพเสาไฟ
                </Button>
                <div style={{ textAlign: "center" }}>
                  {data?.img_preview ? (
                    <img src={data.img_preview} alt="Image" style={{ marginTop: "1rem", width: "auto", height: "400px" }} />
                  ) : !data?.device_img ? (
                    <PhotoIcon style={{ marginTop: "1rem", width: 150, height: 150 }} color="disabled" />
                  ) : data.device_img.startsWith("data") ? (
                    <img src={data.device_img} alt="Image" style={{ marginTop: "1rem", width: "auto", height: "auto" }} />
                  ) : (
                    <img
                      src={process.env.NEXT_PUBLIC_API_KEY_UPLOAD + data.device_img}
                      alt="Image"
                      style={{ marginTop: "1rem", width: "auto", height: "400px" }}
                    />
                  )}
                </div>
              </Grid>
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
          </Card>
        </Box>
      </Paperbase>
    </>
  );
}
