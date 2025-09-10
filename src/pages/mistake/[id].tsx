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
import { GoogleMap, useLoadScript, Marker } from "@react-google-maps/api"
import Grid from "@mui/material/Grid"
import Link from "@mui/material/Link"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Image from "next/image"
interface LampData {
  id?: number | undefined
  datetime?: string | undefined
  createtime?: string | undefined
  Node_ID?: string | undefined
  Dev_ID?: string | undefined
  Dev_Model?: string | undefined
  Batt_Type?: string | undefined
  BatteryTemp?: string | undefined
  BatterySOC?: string | undefined
  BatteryVolt?: string | undefined
  LampVoltage?: string | undefined
  LampCurrent?: string | undefined
  LampPower?: string | undefined
  LampStatus?: string | undefined
  Brightness?: string | undefined
  ChargeMode?: string | undefined
  Intelligent?: string | undefined
  Alarm?: string | undefined
  Minimum_battery_voltage_of_the_day?: string | undefined
  Maximum_battery_voltage_of_the_day?: string | undefined
  Maximum_charg_current_of_the_day?: string | undefined
  Maximum_discharg_current_of_the_day?: string | undefined
  Charging_AH_of_the_day?: string | undefined
  Disharging_AH_of_the_day?: string | undefined
  Generated_energy_of_day?: string | undefined
  Used_energy_of_day?: string | undefined
  Run_days?: string | undefined
  CumulativeGeneration?: string | undefined
  ElectricityConsumption?: string | undefined
  LightControlDelay?: string | undefined
  LightControlVoltage?: string | undefined
  SerialRead?: string | undefined
  uuid?: string | undefined
  project_id?: string | undefined
  device_id?: string | undefined
  device_topic?: string | undefined
  device_type_id?: any | undefined
  device_district?: string | undefined
  device_lat?: string | undefined
  device_lng?: string | undefined
  createdAt?: string | undefined
  updatedAt?: string | undefined
  device_brightness?: any | undefined
  device_status?: number | any
  power_status?: number | any
}

interface Project {
  id?: string | undefined
  project_id?: string | undefined
  project_name?: string | undefined
  address?: string | undefined
  contract?: string | undefined
  gateway_id?: string | undefined
}

export default function Update() {
  const [open, setOpen] = useState<boolean>(false)
  const [dataProject, setDataProject] = useState<Project[]>([])
  const [projectNum, setProjectNum] = React.useState<string>("")
  const titlepage = { indexpage: "เสาผิดปกติ" }
  const session = useSession()
  const id = useRouter()
  const uuid = id.query.id
  const [data, setData] = useState<LampData | null>({
    Node_ID: "",
    Dev_ID: "",
    device_lat: "",
    device_lng: "",
  })

  const fetchdata = async () => {
    const get_res = await fetch(
      `${process.env.NEXT_PUBLIC_API_KEY}/lamp_data_inner/${uuid}`
    )
    const json = await get_res.json()

    setData(json[0])

  }

  useEffect(() => {
    fetchdata()
  }, [])

  console.log(data)

  const confirmsubmit = async (e: FormEvent) => {
    e.preventDefault()
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/device`, {
      method: "PUT",
      body: JSON.stringify(data),
      headers: {
        "Access-Control-Allow-Origin": "*",
        "Content-Type": "application/json",
      },
    })
    if (res) {
      Swal.fire({ title: "แก้ไขข้อมูลสำเร็จ !", text: "", icon: "success" })
      window.location.href = "/mistake"
    } else {
      Swal.fire({
        title: "เกิดข้อผิดพลาด !",
        text: "ไม่สามารถดำเนินการได้ !",
        icon: "error",
      })
    }
  }

  // const handleDeviceChange = (e: SelectChangeEvent<string>) => {
  //   const selectedValue = e.target.value
  //   setProjectNum(selectedValue)
  //   setData({ ...data, project_id: selectedValue })
  // }

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
  })

  if (!isLoaded) return <div>Loading...</div>

  const markerOptions = {
    icon: {
      url: "/assets/img/off.png",
      scaledSize: new window.google.maps.Size(50, 50),
    },
    iconSize: new window.google.maps.Size(50, 50),
  }

  return (
    <>
      <Paperbase>
        <CardContent>
          {/* <h4>เพิ่มผู้ใช้งาน</h4> */}
          <Typography variant="h5" color="textPrimary">
            แจ้งเตือนความผิดปกติ
          </Typography>

          <Breadcrumbs aria-label="breadcrumb">
            <Link underline="hover" color="inherit" href="/">
              {titlepage.indexpage}
            </Link>
            <Typography color="text.primary">{data?.device_id}</Typography>
          </Breadcrumbs>
        </CardContent>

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
              <Grid item xs={3}>
                <label style={{ textAlign: "left" }}>หมายเลขเสาไฟ</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.device_id}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, Dev_ID: e.target.value })
                  }}
                />
              </Grid>
              <Grid item xs={3}>
                <label style={{ textAlign: "left" }}>หมายเลขโครงการ</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.Node_ID}
                  disabled
                  id=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, Node_ID: e.target.value })
                  }}
                />
              </Grid>

              <Grid item xs={3}>
                <label style={{ textAlign: "left" }}>ละติจูด</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.device_lat}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, device_lat: e.target.value })
                  }}
                />
              </Grid>
              <Grid item xs={3}>
                <label style={{ textAlign: "left" }}>ลองจิจูด</label>
                <TextField
                  style={{ marginTop: ".5rem" }}
                  margin="normal"
                  fullWidth
                  value={data?.device_lng}
                  disabled
                  id=""
                  label=""
                  name=""
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
                    setData({ ...data, device_lng: e.target.value })
                  }}
                />
              </Grid>

              <Grid item xs={3}></Grid>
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
                  ตำแหน่งเสาไฟ
                </label>
              </Grid>
            </Grid>
            <Grid container spacing={1}>
              <Grid item xs={12}>
                <Grid sx={{ padding: "3rem" }} container spacing={1}>
                  <Grid item xs={12}>
                    <GoogleMap
                      mapContainerStyle={{ width: "100%", height: "500px" }}
                      zoom={12}
                      center={{
                        lat: parseFloat(data?.device_lat ?? ""),
                        lng: parseFloat(data?.device_lng ?? ""),
                      }}
                      mapContainerClassName="map-container"
                    >
                      <Marker
                        position={{
                          lat: parseFloat(data?.device_lat ?? ""),
                          lng: parseFloat(data?.device_lng ?? ""),
                        }}
                        options={markerOptions}
                      />
                    </GoogleMap>
                  </Grid>
                </Grid>
              </Grid>
            </Grid>
            <Grid container spacing={1}>
              <Grid item xs={5}></Grid>
            
              <Grid item xs={2}>
                <Button
                  fullWidth
                  color="error"
                  variant="contained"
                  // endIcon={<SendIcon />}
                  sx={{ margin: 2 }}
                  onClick={() => {
                    Router.push("/mistake")
                  }}
                >
                  กลับ
                </Button>
              </Grid>
              <Grid item xs={5}></Grid>
            </Grid>
          </Card>
        </Box>
      </Paperbase>
    </>
  )
}
