import React from "react";
import Resizer from "react-image-file-resizer";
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
import Image from "next/image";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import CloudUploadOutlinedIcon from "@mui/icons-material/CloudUploadOutlined";
import PhotoIcon from "@mui/icons-material/Photo";
import VisibilityIcon from "@mui/icons-material/Visibility";
import BrokenImageIcon from "@mui/icons-material/BrokenImage";
import { Dialog, DialogContent, DialogTitle, DialogActions, Divider } from "@mui/material";
interface Device {
  project_id?: string;
  device_id?: string | undefined;
  device_topic?: string;
  device_type_id?: string;
  device_district?: string;
  device_lat?: string;
  device_lng?: string;
  device_status?: boolean;
  power_status?: boolean;
  device_img?: string | any;
  file?: File;
  img_preview?: string | undefined;
  del_file?: string | undefined;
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
  const [devices, setDevices] = useState<Device[]>([]);
  const [open, setOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<Device | null>(null);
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
    del_file: "",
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
  };
  const confirmsubmit: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    Swal.fire({
      title: "กำลังแก้ไขข้อมูล...",
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      },
    });

    const errors: string[] = [];

    for (const device of devices) {
      try {
        const formData = new FormData();
        const fileName = device.device_img ? encodeURIComponent(device.device_img) : null;
        let res_upload;
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/device`, {
          method: "PUT",
          body: JSON.stringify(device),
          headers: {
            "Content-Type": "application/json",
          },
        });
        if (device.file && fileName !== null) {
          formData.append("file", device.file, fileName);
          const upload = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/upload/insertSingleUpload`, {
            method: "POST",
            body: formData,
          });
          res_upload = upload;
        }
        if (device.del_file) {
          const delete_file = await fetch(`${process.env.NEXT_PUBLIC_API_KEY_DEL ?? ""}${device.del_file}`);
        }
        if (!res.ok) {
          const errorText = await res.text();
          errors.push(`${device.device_id}: ${errorText}`);
        }
      } catch (error) {
        errors.push(`${device.device_id}: ไม่สามารถส่งข้อมูลได้`);
      }
    }

    if (errors.length === 0) {
      Swal.close();
      Swal.fire({ title: "แก้ไขข้อมูลสำเร็จ !", icon: "success" }).then(() => {
        window.location.href = "/lamp";
      });
    } else {
      Swal.close();
      Swal.fire({
        title: "บางรายการแก้ไขไม่สำเร็จ",
        html: errors.join("<br/>"),
        icon: "error",
      });
    }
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
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/device/${projectNum}`, {
        method: "POST",
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Content-Type": "application/json",
        },
      });

      if (res.ok) {
        const json = await res.json();
        setDevices(json);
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

  const handleClickOpen = (deviceImg: any) => {
    setSelectedImage(deviceImg);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleRemoveImage = (index: number) => {
    const newDevices = [...devices];
    newDevices[index].del_file = newDevices[index].device_img;
    newDevices[index].device_img = null;
    setDevices(newDevices);
  };
  const handleUpload = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    if (e.target.files && e.target.files[0]) {
      const newDevices = [...devices];
      const newName = newDevices[index].device_id + ".jpg";

      newDevices[index].device_img = newName;
      newDevices[index].file = e.target.files[0];
      newDevices[index].img_preview = URL.createObjectURL(e.target.files[0]);
      setDevices(newDevices);
    }
  };
  const DisplayImage = () => {
    if (!selectedImage) return null;

    if (selectedImage.img_preview) {
      return <img src={selectedImage.img_preview} alt="Image" style={{ marginTop: "1rem", width: "auto", height: "400px" }} />;
    }

    if (selectedImage.device_img?.startsWith("data")) {
      return <img src={selectedImage.device_img} alt="Image" style={{ marginTop: "1rem", width: "auto", height: "auto" }} />;
    } else {
      return (
        <img
          src={`${process.env.NEXT_PUBLIC_API_KEY_UPLOAD ?? ""}${selectedImage.device_img}`}
          alt="Image"
          style={{ marginTop: "1rem", width: "auto", height: "400px" }}
        />
      );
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
            <Grid item md={4.5} sm={6}></Grid>
          </Grid>
          <Grid container spacing={1}>
            <Grid item xs={4} md={5.5} sm={5}></Grid>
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
            <Grid item xs={4} md={5.5} sm={5}></Grid>
          </Grid>
        </Card>
        <>
          {devices.length > 0 && (
            <Box component="form" onSubmit={confirmsubmit}>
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
                {devices.map((device, index) => (
                  <React.Fragment key={index}>
                    <Grid container sx={{ padding: "1rem" }} spacing={1}>
                      <Grid item xs={12} md={3} sm={4}>
                        <label style={{ textAlign: "left" }}>หมายเลขเสาไฟ</label>
                        <TextField
                          value={device.device_id}
                          style={{ marginTop: ".5rem" }}
                          margin="normal"
                          fullWidth
                          required
                          id=""
                          name=""
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            const newDevices = [...devices];
                            newDevices[index].device_id = e.target.value;
                            setDevices(newDevices);
                          }}
                          
                        />
                      </Grid>
                      <Grid item xs={6} md={2.5} sm={4}>
                        <label style={{ textAlign: "left" }}>ละติจูด</label>
                        <TextField
                          value={device.device_lat}
                          style={{ marginTop: ".5rem" }}
                          margin="normal"
                          fullWidth
                          required
                          id=""
                          name=""
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            const newDevices = [...devices];
                            newDevices[index].device_lat = e.target.value;
                            setDevices(newDevices);
                          }}
                        />
                      </Grid>
                      <Grid item xs={6} md={2.5} sm={4}>
                        <label style={{ textAlign: "left" }}>ลองจิจูด</label>
                        <TextField
                          value={device.device_lng}
                          style={{ marginTop: ".5rem" }}
                          margin="normal"
                          fullWidth
                          required
                          id=""
                          name=""
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                            const newDevices = [...devices];
                            newDevices[index].device_lng = e.target.value;
                            setDevices(newDevices);
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} md={2} sm={4}>
                        <br />
                        <Button fullWidth color="primary" variant="outlined" startIcon={<CloudUploadOutlinedIcon />} style={{ marginTop: "1rem" }}>
                          <input
                            type="file"
                            accept=".png,.jpg,.jpeg"
                            onChange={(e) => handleUpload(e, index)}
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
                      </Grid>
                      <Grid item xs={6} md={1} sm={4}>
                        <br />
                        {device?.device_img ? (
                          <Button
                            fullWidth
                            color="secondary"
                            variant="outlined"
                            style={{ marginTop: "1rem" }}
                            onClick={() => {
                              if (device.device_img) {
                                handleClickOpen(device);
                              }
                            }}
                          >
                            <VisibilityIcon />
                          </Button>
                        ) : null}
                      </Grid>
                      <Grid item xs={6} md={1} sm={4}>
                        <br />
                        {device?.device_img ? (
                          <Button fullWidth color="error" variant="outlined" style={{ marginTop: "1rem" }} onClick={() => handleRemoveImage(index)}>
                            ลบรูปภาพ
                          </Button>
                        ) : null}
                      </Grid>
                    </Grid>
                    <Dialog open={open} onClose={handleClose}>
                      <DialogTitle>
                        {/* {selectedImage && (
                        <Typography variant="subtitle1">{devices.find((item) => item.device_img === selectedImage}</Typography>
                      )} */}
                        <Typography variant="subtitle1">{selectedImage?.device_id}</Typography>
                      </DialogTitle>
                      <DialogContent>
                        {/* {selectedImage && <img src={selectedImage} alt="Selected Image" style={{ width: "auto", height: "350px" }} />} */}

                        {/* {!selectedImage ? (
                        <PhotoIcon style={{ marginTop: "1rem", width: 150, height: 150 }} color="disabled" />
                      ) : selectedImage.startsWith("data") ? (
                        <img src={selectedImage} alt="Image" style={{ marginTop: "1rem", width: "auto", height: "auto" }} />
                      ) : (
                        <img
                          src={process.env.NEXT_PUBLIC_API_KEY_UPLOAD + selectedImage}
                          alt="Image"
                          style={{ marginTop: "1rem", width: "auto", height: "400px" }}
                        />
                      )} */}
                        {DisplayImage()}
                      </DialogContent>
                      <DialogActions>
                        <Button onClick={handleClose} color="primary">
                          ปิด
                        </Button>
                      </DialogActions>
                    </Dialog>
                    {index < devices.length - 1 && (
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
                      disabled={devices.length == 0}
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
          )}
        </>
      </Paperbase>
    </>
  );
}
