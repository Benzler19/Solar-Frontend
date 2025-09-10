import React from "react";
import Paperbase from "@/component/layout";
import { useState } from "react";
import { useSession } from "next-auth/react";
import Router from "next/router";
import Swal from "sweetalert2"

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
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";

interface Users {
  firstname?: string;
  lastname?: string;
  email?: string;
  username?: string;
  password?: string;
  role?: string;
  token?: string;
}

const titlepage = { indexpage: "หน้าแรก", pagename: "ข้อมูลผู้ใช้งาน", createname: "เพิ่มผู้ใช้งาน" }

export default function Create() {
  const arr = ["จัดการผู้ใช้งาน", "เพิ่มผู้ใช้"];
  const session = useSession();
  const [data, setData] = useState<Users | null>({
    firstname: "",
    lastname: "",
    username: "",
    password: "",
    role: "",
    email: "",
  });
  const confirmsubmit = async () => {
    setData({ ...data, token: session.data?.accessToken });
    // console.log(JSON.stringify(data));
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/user`, {
      method: "POST",
      body: JSON.stringify(data),
      headers: { "Access-Control-Allow-Origin": "*", "Content-Type": "application/json" },
    });
    if (res) {
      Swal.fire({ title: "เพิ่มข้อมูลสำเร็จ !", text: "", icon: "success" })
      window.location.href = "/users";
    } else {
      Swal.fire({
        title: "เกิดข้อผิดพลาด !",
        text: "ไม่สามารถดำเนินการได้ !",
        icon: "error",
      })
    }
  };

  return (
    <Paperbase>
      <Card sx={{ marginBottom: 2 }}>
        <CardContent>
          {/* <h4>เพิ่มผู้ใช้งาน</h4> */}
          <Breadcrumbs aria-label="breadcrumb">
            <Link underline="hover" color="inherit" href="/">
              {titlepage.indexpage}
            </Link>
            <Link underline="hover" color="inherit" href="/users">
              {titlepage.pagename}
            </Link>
            {/* <Typography color="text.primary">{titlepage.pagename}</Typography> */}
            <Typography color="text.primary">{titlepage.createname}</Typography>
          </Breadcrumbs> 
          {/* <Breadcrum title={arr}></Breadcrum> */}
        </CardContent>
      </Card>
      <Box component="form" onSubmit={confirmsubmit}>
        <Card>
          <CardContent>
            เพิ่มผู้ใช้งาน
            <TextField
              margin="normal"
              fullWidth
              required
              id="firstname"
              label="firstname"
              name="firstname"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setData({ ...data, firstname: e.target.value });
              }}
            />
            <TextField
              margin="normal"
              fullWidth
              required
              id="lastname"
              label="lastname"
              name="lastname"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setData({ ...data, lastname: e.target.value });
              }}
            />
            <TextField
              margin="normal"
              fullWidth
              required
              id="username"
              label="username"
              name="username"
              //   autoComplete="username"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setData({ ...data, username: e.target.value });
              }}
            />
            <TextField
              margin="normal"
              fullWidth
              required
              id="password"
              label="password"
              name="password"
              // autoComplete="password"
              type="password"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setData({ ...data, password: e.target.value });
              }}
            />
            <TextField
              margin="normal"
              fullWidth
              required
              id="email"
              label="email"
              name="email"
              autoComplete="email"
              type="email"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setData({ ...data, email: e.target.value });
              }}
            />
            <FormControl fullWidth>
              <InputLabel id="demo-simple-select-label">Role</InputLabel>
              <Select
                labelId="demo-simple-select-label"
                id="demo-simple-select"
                value={data?.role}
                label="role"
                required
                onChange={(e: SelectChangeEvent) => {
                  setData({ ...data, role: e.target.value });
                }}
              >
                <MenuItem value="admin">admin</MenuItem>
                <MenuItem value="เจ้าหน้าที่">เจ้าหน้าที่ อบจ.</MenuItem>
              </Select>
            </FormControl>
            <Button
              type="submit"
              variant="contained"
              endIcon={<SendIcon />}
              sx={{ marginTop: 2 }}
            >
              บันทึก
            </Button>
          </CardContent>
        </Card>
      </Box>
    </Paperbase>
  );
}
