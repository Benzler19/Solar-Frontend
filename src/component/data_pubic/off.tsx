import * as React from "react"
import Card from "@mui/material/Card"
import CardContent from "@mui/material/CardContent"
import Typography from "@mui/material/Typography"
import Grid from "@mui/material/Grid"
import FlashOffIcon from "@mui/icons-material/FlashOff"
import Tooltip from "@mui/material/Tooltip"
import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import Router from "next/router"
import RadioButtonCheckedIcon from '@mui/icons-material/RadioButtonChecked';
import Avatar from '@mui/material/Avatar';
interface Device {
  ischecked: boolean
  uuid?: string | undefined
  project_id?: string | undefined
  device_id?: string | undefined
  device_topic?: string | undefined
  device_type_id?: string | undefined
  device_district?: string | undefined
  device_lat?: string | undefined
  device_lng?: string | undefined
  device_brightness?: string
  device_status?: boolean
  power_status?: boolean
  datetime?: string | undefined
  LampStatus?: string | undefined
  gateway_id: string | undefined
}
type Props = {
  title: String
  selectedPhase: any;
}

const Cardheader = ({ title,selectedPhase }: Props) => {

  return (
    <Typography
      sx={{ fontSize: 20, fontWeight: "bold" }}
      color="text.secondary"
      gutterBottom
    >
      {title}
    </Typography>
  )
}

export default function Off({ title,selectedPhase }: Props) {
  const session = useSession()
  const [devices, setDevice] = useState<Device[]>([])
  const [isDataFetched, setIsDataFetched] = useState(false); 
  const fetchdetail = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/lamp_data_left`)
    const json: Device[] = await res.json()

    {/* ห้ามลบ */}
    const filteredData = json.filter((row) => (new Date().getTime() - new Date(row.datetime ?? '').getTime()) / 3600000 <=
    24 && row.LampStatus === "OFF")
    {/* ห้ามลบ */}

    //  const filteredData = json.filter((row) => row.LampStatus === "OFF" || row.LampStatus === null)
    setDevice(filteredData)
  }
  const filteredProjects = devices.filter((project) => {
    return selectedPhase === "" || project.gateway_id === selectedPhase;
  });
  useEffect(() => {
    if (!isDataFetched) { 
      fetchdetail();
    }
  }, [isDataFetched]);
  return (
    <>
      <Grid item xl={3}>
        <Card>
          <Tooltip disableFocusListener title="ปิด">
            <CardContent>
              <Cardheader title={"ปิด"} selectedPhase={selectedPhase}/>
              <div style={{ display: "flex" }}>
                {/* ห้ามลบ */}
              <Avatar alt="Remy Sharp" src="/assets/img/light-off.png" sx={{ width: 24, height: 24 }}/>&nbsp;&nbsp;{filteredProjects.length}
               {/* ห้ามลบ */}
               {/* <Avatar alt="Remy Sharp" src="/assets/img/light-off.png" sx={{ width: 24, height: 24 }}/>&nbsp;&nbsp;{devices.length} */}
              </div>
            </CardContent>
          </Tooltip>
        </Card>
      </Grid>
    </>
  )
}
