import React, {
  FormEvent,
  ChangeEvent,
  MouseEvent,
  useState,
  useEffect,
} from "react"
import { useRouter } from "next/router"
import Paperbase from "@/component/layout"
import Router from "next/router"
import Swal from "sweetalert2"

import Box from "@mui/material/Box"
import Card from "@mui/material/Card"
import CardActions from "@mui/material/CardActions"
import CardContent from "@mui/material/CardContent"
import Button from "@mui/material/Button"
import Typography from "@mui/material/Typography"
import { TextField } from "@mui/material"
import Select, { SelectChangeEvent } from "@mui/material/Select"
import MenuItem from "@mui/material/MenuItem"
import FormControl from "@mui/material/FormControl"
import InputLabel from "@mui/material/InputLabel"
import SendIcon from "@mui/icons-material/Send"
import Breadcrum from "@/component/layout/Breadcrum"
import { useSession } from "next-auth/react"

import Dialog from "@mui/material/Dialog"
import DialogActions from "@mui/material/DialogActions"
import DialogContent from "@mui/material/DialogContent"
import DialogContentText from "@mui/material/DialogContentText"
import DialogTitle from "@mui/material/DialogTitle"
import OutlinedInput from "@mui/material/OutlinedInput"
import InputAdornment from "@mui/material/InputAdornment"
import FormHelperText from "@mui/material/FormHelperText"
import Visibility from "@mui/icons-material/Visibility"
import VisibilityOff from "@mui/icons-material/VisibilityOff"
import IconButton from "@mui/material/IconButton"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Link from "@mui/material/Link"

interface Users {
  uuid?: string
  firstname?: string
  lastname?: string
  email?: string
  username?: string
  password?: string
  token?: string
  role?: string
}

export default function Update() {
  const [showPassword, setShowPassword] = React.useState(false)
  const handleClickShowPassword = () => setShowPassword((show) => !show)
  const handleMouseDownPassword = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    event.preventDefault()
  }

  const [open, setOpen] = React.useState(false)
  const arr = ["จัดการผู้ใช้งาน", "เพิ่มผู้ใช้"]
  const session = useSession()
  const [c_pass1, setC_pass1] = useState<string>("")
  const [c_pass2, setC_pass2] = useState<string>("")

  // const [c_pass2, setC_pass2] = useState();
  const id = useRouter()
  const uuid = id.query.id
  const [data, setData] = useState<Users | null>({
    uuid: "",
    firstname: "",
    lastname: "",
    username: "",
    password: "",
    email: "",
    role: "",
  })

  const titlepage = {
    indexpage: "หน้าแรก",
    pagename: "ข้อมูลผู้ใช้งาน",
    editname: "จัดการผู้ใช้งาน",
  }

  const fetchdata = async () => {
    const get_res = await fetch(
      `${process.env.NEXT_PUBLIC_API_KEY}/user/${uuid}`
    )
    const json = await get_res.json()
    setData(json)
  }

  useEffect(() => {
    fetchdata()
  }, [uuid])
  const confirmsubmit = async (e: FormEvent) => {
    e.preventDefault()
    setData({ ...data, token: session.data?.accessToken })
    // console.log("data", data);
    // console.log(JSON.stringify(data));
    console.log("c_pass1", c_pass1)

    if (c_pass1 === c_pass2) {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/user`, {
        method: "PUT",
        body: JSON.stringify(data),
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Content-Type": "application/json",
        },
      })
      if (res) {
        Swal.fire({ title: "แก้ไขข้อมูลสำดร็จ !", text: "", icon: "success" })
        window.location.href = "/users"
      } else {
        Swal.fire({
          title: "เกิดข้อผิดพลาด !",
          text: "ไม่สามารถดำเนินการได้ !",
          icon: "error",
        })
      }
    } else {
      Swal.fire({
        title: "รหัสผ่านไม่ตรงกัน !",
        text: "ไม่สามารถดำเนินการได้ !",
        icon: "error",
      })
    }
  }

  const handleClickOpen = () => {
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
  }

  return (
    <Paperbase>
      <Card sx={{ marginBottom: 2 }}>
        <CardContent>
          {/* <h4>เพิ่มผู้ใช้งาน</h4> */}
          {/* <Breadcrum title={arr}></Breadcrum> */}
          <Breadcrumbs aria-label="breadcrumb">
            <Link underline="hover" color="inherit" href="/">
              {titlepage.indexpage}
            </Link>
            <Link underline="hover" color="inherit" href="/users">
              {titlepage.pagename}
            </Link>
            <Typography color="text.primary">{titlepage.editname}</Typography>
          </Breadcrumbs>
        </CardContent>
      </Card>
      <Box component="form" onSubmit={confirmsubmit}>
        <Card>
          <CardContent>
            เพิ่มผู้ใช้งาน
            <TextField
              margin="normal"
              value={data?.firstname}
              fullWidth
              required
              id="firstname"
              label="firstname"
              name="firstname"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setData({ ...data, firstname: e.target.value })
              }}
            />
            <TextField
              margin="normal"
              value={data?.lastname}
              fullWidth
              required
              id="lastname"
              label="lastname"
              name="lastname"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setData({ ...data, lastname: e.target.value })
              }}
            />
            <TextField
              margin="normal"
              value={data?.username}
              fullWidth
              required
              id="username"
              label="username"
              name="username"
              //   autoComplete="username"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setData({ ...data, username: e.target.value })
              }}
            />
            <TextField
              margin="normal"
              value={data?.email}
              fullWidth
              required
              id="email"
              label="email"
              name="email"
              autoComplete="email"
              type="email"
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                setData({ ...data, email: e.target.value })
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
                  setData({ ...data, role: e.target.value })
                }}
              >
                <MenuItem value="admin">admin</MenuItem>
                <MenuItem value="เจ้าหน้าที่">เจ้าหน้าที่ อบจ.</MenuItem>
              </Select>
            </FormControl>
            <Button
              variant="contained"
              sx={{ marginTop: 2, marginRight: 2 }}
              onClick={handleClickOpen}
            >
              เปลี่ยนรหัสผ่าน
            </Button>
            <Dialog
              open={open}
              onClose={handleClose}
              aria-labelledby="alert-dialog-title"
              aria-describedby="alert-dialog-description"
            >
              <DialogTitle id="alert-dialog-title">
                {"เปลียนรหัสผ่าน"}
              </DialogTitle>
              <DialogContent>
                <DialogContentText id="alert-dialog-description">
                  {/* <TextField
                                        id="outlined-password-input"
                                        type="password"
                                        autoComplete="current-password"
                                        margin="normal"
                                        value={c_pass1}
                                        fullWidth
                                        required
                                        label="กรอกรหัสผ่าน"
                                        name="password"
                                        onChange={(e) => {
                                            setC_pass1(e.target.value)

                                        }} /> */}
                  {/* <TextField
                                        id="outlined-password-input"
                                        type="password"
                                        autoComplete="current-password"
                                        margin="normal"
                                        value={c_pass2}
                                        fullWidth
                                        required
                                        label="ยื่นยันรหัสผ่าน"
                                        name="password"
                                        onChange={(e) => {
                                            setC_pass2(e.target.value)
                                        }} /> */}
                  <FormControl sx={{ m: 1, width: "96%" }} variant="outlined">
                    <InputLabel htmlFor="outlined-adornment-password">
                      กรอกรหัสผ่าน
                    </InputLabel>
                    <OutlinedInput
                      required
                      fullWidth
                      value={c_pass1}
                      onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                        const value = e.target.value
                        setC_pass1(value)
                        setData((prevData) => ({
                          ...prevData,
                          password: value,
                        }))
                      }}
                      id="outlined-adornment-password"
                      type={showPassword ? "text" : "password"}
                      endAdornment={
                        <InputAdornment position="end">
                          <IconButton
                            aria-label="toggle password visibility"
                            onClick={handleClickShowPassword}
                            onMouseDown={handleMouseDownPassword}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      }
                      label="ยื่นยันรหัสผ่าน"
                    />
                  </FormControl>
                  <FormControl sx={{ m: 1, width: "96%" }} variant="outlined">
                    <InputLabel htmlFor="outlined-adornment-password">
                      ยื่นยันรหัสผ่าน
                    </InputLabel>
                    <OutlinedInput
                      required
                      fullWidth
                      value={c_pass2}
                      onChange={(e) => {
                        setC_pass2(e.target.value)
                      }}
                      id="outlined-adornment-password"
                      type={showPassword ? "text" : "password"}
                      endAdornment={
                        <InputAdornment position="end">
                          <IconButton
                            aria-label="toggle password visibility"
                            onClick={handleClickShowPassword}
                            onMouseDown={handleMouseDownPassword}
                            edge="end"
                          >
                            {showPassword ? <VisibilityOff /> : <Visibility />}
                          </IconButton>
                        </InputAdornment>
                      }
                      label="ยื่นยันรหัสผ่าน"
                    />
                  </FormControl>
                </DialogContentText>
              </DialogContent>
              <DialogActions>
                <Button onClick={handleClose}>ยกเลิก</Button>
                <Button onClick={handleClose} autoFocus>
                  ยืนยัน
                </Button>
              </DialogActions>
            </Dialog>
            <Button
              type="submit"
              variant="contained"
              endIcon={<SendIcon />}
              sx={{ marginTop: 2 }}
            >
              Send
            </Button>
          </CardContent>
        </Card>
      </Box>
    </Paperbase>
  )
}
