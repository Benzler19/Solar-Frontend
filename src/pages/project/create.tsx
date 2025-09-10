import React from "react";
import Paperbase from "@/component/layout";
import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import Router from "next/router";
import Swal from "sweetalert2";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { TextField } from "@mui/material";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import Grid from "@mui/material/Grid";
import { useLoadScript } from "@react-google-maps/api";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import MenuItem from "@mui/material/MenuItem";

interface Project {
  id?: string | undefined;
  project_id?: string | undefined;
  project_name?: string | undefined;
  address?: string | undefined;
  contract?: string | undefined;
  gateway_id?: string | undefined;
  phase?: string | undefined;
  company_id?: number;
  create_by?: string | undefined;
}

interface Company {
  id: number;
  company_name: string;
  type: string;
}
export default function Create() {
  const arr = ["เพิ่มโครงการ"];
  const session = useSession();
  const session_company = session.data?.user?.company_id;
  const session_username = session.data?.user?.username;
  const [data, setData] = useState<Project | null>({
    project_id: "",
    project_name: "",
    address: "",
    contract: "",
    gateway_id: "",
    company_id: session_company,
    create_by: session_username,
  });
  const [company, setCompany] = useState<Company[]>([]);
  const [companyType, setCompanyType] = useState<Company[]>([]);
  const fetchdetail = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/company`);
    const json: Company[] = await res.json();
    setCompany(json);
    const get_res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/company/${session_company}`);
    const jsonType: Company[] = await get_res.json();
    setCompanyType(jsonType);
  };

  useEffect(() => {
    fetchdetail();
  }, [session.status]);

  const confirmsubmit: React.FormEventHandler<HTMLFormElement> = async (event) => {
    event.preventDefault();
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/project`, {
        method: "POST",
        body: JSON.stringify(data),
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Content-Type": "application/json",
        },
      });

      if (res.ok) {
        Swal.fire({ title: "เพิ่มข้อมูลสำเร็จ !", text: "", icon: "success" });
        window.location.href = "/project";
      } else {
        Swal.fire({
          title: "เกิดข้อผิดพลาด !",
          text: "มีหมายเลขโครงการนี้แล้ว !",
          icon: "error",
        });
      }
    } catch (error) {
      console.error(error);
      Swal.fire({
        title: "เกิดข้อผิดพลาด !",
        text: "ไม่สามารถดำเนินการได้ !",
        icon: "error",
      });
    }
  };

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
  });

  const titlepage = {
    indexpage: "หน้าแรก",
    pagename: "โครงการ",
    createpage: "เพิ่มโครงการ",
  };

  if (!isLoaded) return <div>Loading...</div>;

  return (
    <Paperbase>
      <Card sx={{ marginBottom: 2 }}>
        <CardContent>
          {/* <h4>เพิ่มผู้ใช้งาน</h4> */}
          <Breadcrumbs aria-label="breadcrumb">
            <Link underline="hover" color="inherit" href="/">
              {titlepage.indexpage}
            </Link>
            <Link underline="hover" color="inherit" href="/project">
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
                required
                value={data?.project_id}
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
                required
                id=""
                value={data?.project_name}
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
                value={data?.contract}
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
                value={data?.address}
                name=""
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
                value={data?.gateway_id}
                required
                id=""
                name=""
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                  setData({ ...data, gateway_id: e.target.value });
                }}
              />
            </Grid>
            <Grid item xs={6} md={3} sm={6}>
              <label style={{ textAlign: "left" }}>Phase</label>
              <TextField
                style={{ marginTop: ".5rem" }}
                margin="normal"
                fullWidth
                value={data?.phase}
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
                value={data?.company_id}
                onChange={(event: SelectChangeEvent<any>) => {
                  setData({ ...data, company_id: event.target.value });
                }}
                style={{ width: "100%", marginTop: ".5rem" }}
                disabled={companyType[0]?.type === "b"}
              >
                {/* {company.map((row) => (
                    <MenuItem key={row.id} value={row.id}>
                      {row.company_name}
                    </MenuItem>
                  ))} */}
                {company
                  .filter((row) => row.id !== 4)
                  .map((row) => (
                    <MenuItem key={row.id} value={row.id}>
                      {row.company_name}
                    </MenuItem>
                  ))}
              </Select>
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
                Router.push("/project");
              }}
            >
              ยกเลิก
            </Button>
          </Grid>
          <Grid item xs={2} md={5} sm={4}></Grid>
        </Grid>
      </Box>
    </Paperbase>
  );
}
