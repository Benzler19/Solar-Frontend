import * as React from "react"
import Card from "@mui/material/Card"
import CardContent from "@mui/material/CardContent"
import Typography from "@mui/material/Typography"
import Grid from "@mui/material/Grid"
import Tooltip from "@mui/material/Tooltip"
import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
// import { BarChart,PieChart,axisClasses } from "@mui/x-charts"

// const chartSetting = {
//   yAxis: [
//     {
//       label: "rainfall (mm)",
//     },
//   ],
//   width: 500,
//   height: 300,
//   sx: {
//     [`.${axisClasses.left} .${axisClasses.label}`]: {
//       transform: "rotate(-90deg) translate(0px, -20px)",
//     },
//   },
// }

const valueFormatter = (value: number) => `${value}mm`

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
  gateway_id?: string | undefined
  phase?: string | undefined
}

type Props = {
  title: String
  selectedPhase: any
}

const Cardheader = ({ title, selectedPhase }: Props) => {
  return (
    <Typography
      sx={{ fontSize: 12, fontWeight: "bold" }}
      color="text.secondary"
      gutterBottom
    >
      {title}
    </Typography>
  )
}

export default function StatusOnOff({ title, selectedPhase }: Props) {
  const [devices, setDevice] = useState<Device[]>([])
  const [isDataFetched, setIsDataFetched] = useState(false)
  const [devicesOff, setDeviceOff] = useState<Device[]>([])
  const fetchdetail = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/lamp_data_left`)
    const json: Device[] = await res.json()
    const filteredData = json.filter(
      (row) =>
        (new Date().getTime() - new Date(row.datetime ?? "").getTime()) /
          3600000 <=
        1
    )
    setDevice(filteredData)

    const filteredDataOff = json.filter(
      (row) =>
        (new Date().getTime() - new Date(row.datetime ?? "").getTime()) /
          3600000 >
          1 || row.datetime === null
    )
    setDeviceOff(filteredDataOff)
  }
  const filteredProjects = devices.filter((project) => {
    return selectedPhase === "" || project.phase === selectedPhase
  })
  const filteredProjectsOff = devicesOff.filter((project) => {
    return selectedPhase === "" || project.phase === selectedPhase
  })
  useEffect(() => {
    if (!isDataFetched) {
      fetchdetail()
    }
  }, [isDataFetched])
  const currentDate = new Date()
  const formattedDate = currentDate.toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  })
  return (
    <>
    
        <Card>
          <Tooltip disableFocusListener title="สถานะการเปิด / ปิด ไฟ">
            <CardContent>
              <Grid container spacing={2}>
                <Grid item xs={6} md={6}>
                  <Cardheader
                    title={"สถานะการเปิด / ปิด ไฟ"}
                    selectedPhase={selectedPhase}
                  />

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                    }}
                  >
                    <p style={{ fontSize: "14px" }}>จำนวนเสาไฟเปิด</p>
                    <p style={{ fontSize: "28px", marginRight: "4px" }}>
                      {filteredProjects.length}
                    </p>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                    }}
                  >
                    <p style={{ fontSize: "14px" }}>จำนวนเสาไฟปิด</p>
                    <p style={{ fontSize: "28px", marginRight: "4px" }}>
                      {filteredProjectsOff.length}
                    </p>
                  </div>
                </Grid>

                <Grid item xs={6} md={6}>
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-start",
                    }}
                  >
                    {/* <PieChart
                      series={[
                        {
                          data: [
                            { id: 0, value: 10 },
                            { id: 1, value: 15 },
                            { id: 2, value: 20 },
                          ],
                          highlightScope: {
                            faded: "global",
                            highlighted: "item",
                          },
                          faded: { innerRadius: 30, additionalRadius: -30 },
                          innerRadius: 90,
                          outerRadius: 120,
                          cx: 150,
                          cy: 0,
                        },
                      ]}
                      width={300}
                      height={200}
                    >
                      {/* Adding the "AM" text */}
                    {/* <div
                        style={{
                          position: "absolute",
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                        }}
                      >
                        {formattedDate}AM
                      </div>
                    </PieChart>  */}

                    {/* <div
                      style={{
                        fontSize: "10px",
                        fontWeight: "bold",
                      }}
                    >
                      {formattedDate}AM
                    </div> */}
                  </div>
                </Grid>

                <Grid item xs={6} md={6}></Grid>
                <Grid item xs={6} md={6}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      alignItems: "center",
                      height: "100%",
                    }}
                  >
                    {/* <AccountTreeIcon /> */}
                  </div>
                </Grid>
              </Grid>
            </CardContent>
          </Tooltip>
        </Card>
  
    </>
  )
}
