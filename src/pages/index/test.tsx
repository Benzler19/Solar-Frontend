import Paperbase from "@/component/layout"
import * as React from "react"
import { useState, useEffect } from "react"
import Box from "@mui/material/Box"
import Card from "@mui/material/Card"
import CardContent from "@mui/material/CardContent"
import Grid from "@mui/material/Grid"
import Breadcrumbs from "@mui/material/Breadcrumbs"
import Link from "@mui/material/Link"
import { useSession } from "next-auth/react"
import Router from "next/router"
import SolarCount from "@/component/data/solar_count"
import SolarOn from "@/component/data/solar_on"
import SolarOff from "@/component/data/solar_off"
import SolarProject from "@/component/data/solar_project"
import { GoogleMap, useLoadScript, Marker } from "@react-google-maps/api"
import Select, { SelectChangeEvent } from "@mui/material/Select"
import InputLabel from "@mui/material/InputLabel"
import FormControl from "@mui/material/FormControl"
import MenuItem from "@mui/material/MenuItem"
import Avatar from "@mui/material/Avatar"
import Stack from "@mui/material/Stack"
import Checkbox from "@mui/material/Checkbox"
import GateWayOff from "@/component/data/gateway_off"
import GateWayOn from "@/component/data/gateway_on"
import On from "@/component/data_pubic/on"
import Off from "@/component/data_pubic/off"
interface Project {
  id?: string | undefined
  project_id?: string | undefined
  project_name?: string | undefined
  address?: string | undefined
  contract?: string | undefined
  gateway_id?: string | undefined
}

interface Maps {
  project_id?: string
  device_id?: string
  lat?: number
  lng?: number
  device_status?: Boolean
  datetime?: string | undefined
  LampStatus?: string | undefined
}

interface Center {
  device_id?: string
  device_status?: false
  lat?: number
  lng?: number
  project_id?: string
}

function handleClick(event: React.MouseEvent<HTMLDivElement, MouseEvent>) {
  event.preventDefault()
  console.info("You clicked a breadcrumb.")
}

export default function Home() {
  const session = useSession()
  const processedMaps: string[] = []
  const checkMap: string[] = []
  const [projectNum, setProjectNum] = useState<Project[]>([])
  const [multiMap, setMultiMap] = useState<Maps[]>([])
  const [filterMap, setFilterMap] = useState<Maps[]>([])
  const [maps, setMaps] = React.useState<string>("")
  const [checked, setChecked] = React.useState([false, false])
  const [mapCenter, setMapCenter] = useState({
    lat: 14.975419,
    lng: 102.082903,
  })
  const handleChange1 = (event: React.ChangeEvent<HTMLInputElement>) => {
    setChecked([event.target.checked, event.target.checked])
  }

  const handleChangeProjectNumber = (
    event: SelectChangeEvent<string>
  ): void => {
    const selectedValue = event.target.value
    setMaps(selectedValue)

    const filteredData = multiMap.filter((row) => {
      const isProjectMatched =
        selectedValue === "" || row.project_id === selectedValue
      const isDeviceStatusMatched =
        !checked[0] ||
        (new Date().getTime() - new Date(row.datetime ?? "").getTime()) /
          3600000 <=
          1 && row.LampStatus === "ON"
      const isDeviceMissingMatched =
        !checked[1] ||
        (new Date().getTime() - new Date(row.datetime ?? "").getTime()) /
          3600000 <=
          1 && row.LampStatus === "OFF"
          const isDeviceMissingMatchedOff =
          !checked[2] ||
          (new Date().getTime() - new Date(row.datetime ?? "").getTime()) /
            3600000 >
            1 || row.datetime === null
  
      return isProjectMatched && isDeviceStatusMatched && isDeviceMissingMatched && isDeviceMissingMatchedOff
    }) 

    setFilterMap(filteredData)
  }
  const handleCheckboxChange = (index: number) => (event: React.ChangeEvent<HTMLInputElement>) => {
    const newChecked = [...checked]
    newChecked[index] = event.target.checked
    setChecked(newChecked)
  
    const filteredData = multiMap.filter((row) => {
      const isProjectMatched = maps === "" || row.project_id === maps
      const isDeviceStatusMatched =
        (!newChecked[0] && !newChecked[1] && !newChecked[2]) ||
        (newChecked[0] && (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 <= 1 && row.LampStatus === "ON") ||
        (newChecked[1] && (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 <= 1 && row.LampStatus === "OFF") ||
        (newChecked[2] && ((new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 > 1 || row.datetime === null))
  
      return isProjectMatched && isDeviceStatusMatched
    })
  
    setFilterMap(filteredData)
  }
  

  const validFilterMap = filterMap.filter(
    (position) => position.lat !== undefined
  )

  const center: google.maps.LatLngLiteral =
    validFilterMap.length > 0
      ? { lat: validFilterMap[0].lat!, lng: validFilterMap[0].lng! }
      :  mapCenter;

  const fetchdetail = async () => {
    const res_project = await fetch(
      `${process.env.NEXT_PUBLIC_API_KEY}/project`
    )
    const json_project = await res_project.json()
    setProjectNum(json_project)

    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/lamp_data_left`)
    const json = await res.json()
    setMultiMap(json)
  }

  useEffect(() => {
    const hasReloaded = localStorage.getItem('hasReloaded');

    if (!hasReloaded) {
      localStorage.setItem('hasReloaded', 'true');
      window.location.reload();
    }
    if (session.status === "unauthenticated") {
      Router.replace("/login");
    }
    fetchdetail();
  }, [session.status]);


  useEffect(() => {
    setFilterMap(multiMap)
  }, [multiMap])

  const { isLoaded } = useLoadScript({
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
  })

  if (!isLoaded) return <div>Loading...</div>

  const lightOn = {
    icon: {
      url: "/assets/img/light-on.png",
      scaledSize: new window.google.maps.Size(25, 25),
    },
    iconSize: new window.google.maps.Size(25, 25),
  }

  const lightOff = {
    icon: {
      url: "/assets/img/light-off.png",
      scaledSize: new window.google.maps.Size(25, 25),
    },
    iconSize: new window.google.maps.Size(25, 25),
  }

  const markerOptionsOff = {
    icon: {
      url: "/assets/img/off.png",
      scaledSize: new window.google.maps.Size(25, 25),
    },
    iconSize: new window.google.maps.Size(25, 25),
  }
  return (
    <>
      <Paperbase>
        <div
          role="presentation"
          onClick={handleClick}
          style={{ marginBottom: "1rem" }}
        >
          <Breadcrumbs aria-label="breadcrumb">
            <Link underline="hover" color="inherit" href="/">
              หน้าแรก
            </Link>
          </Breadcrumbs>
        </div>
        <Box>
        <Grid
            container
            spacing={{ xs: 1, md: 3 }}
            columns={{ xs: 1, sm: 6, md: 12 }}
          >
            <Grid item xs={1} sm={3} md={3}>
              <SolarProject />
            </Grid>
            <Grid item xs={1} sm={3} md={3}>
              <SolarCount />
            </Grid>
            <Grid item xs={1} sm={3} md={3}>
              <SolarOn />
            </Grid>
            <Grid item xs={1} sm={3} md={3}>
              <SolarOff />
            </Grid>
            <Grid item xs={1} sm={3} md={3}>
              <On />
            </Grid>
            <Grid item xs={1} sm={3} md={3}>
              <Off />
            </Grid>
          </Grid>
        </Box>

        <Box marginTop={3}>
          <Grid container spacing={2}>
            <Grid item xl={2}>
              <FormControl sx={{ m: 1, minWidth: 170 }}>
                <InputLabel id="demo-simple-select-autowidth-label">
                  เลือกโครงการ
                </InputLabel>
                <Select
                  labelId="demo-simple-select-standard-label"
                  id="demo-simple-select-standard"
                  value={maps}
                  onChange={handleChangeProjectNumber}
                  label="หมายเลขโครงการ"
                  style={{ width: "100%" }}
                >
                  <MenuItem value="">
                    <em>ทั้งหมด</em>
                  </MenuItem>

                  {projectNum.map((row) => (
                    <MenuItem key={row.project_id} value={row.project_id}>
                      {row.project_id}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xl={9}>
              <FormControl sx={{ mt: 2, minWidth: 150 }}>
                <Stack direction="row" spacing={1}>
                  <Checkbox
                    checked={checked[0]}
                    onChange={handleCheckboxChange(0)}
                    value="1"
                  />
                  <Avatar
                    alt="on"
                    src="/assets/img/light-on.png"
                    style={{ marginTop: ".3rem" }}
                  />
                  <label style={{ marginTop: ".4rem" }}>สถานะไฟสว่าง</label>
                </Stack>
              </FormControl>
              <FormControl sx={{ m: 2, minWidth: 150 }}>
                <Stack direction="row" spacing={1}>
                  <Checkbox
                    checked={checked[1]}
                    value="0"
                    onChange={handleCheckboxChange(1)}
                  />
                  <Avatar
                    alt="on"
                    src="/assets/img/light-off.png"
                    style={{ marginTop: ".3rem" }}
                  />
                  <label style={{ marginTop: ".4rem" }}>สถานะไฟดับ</label>
                </Stack>
              </FormControl>
              <FormControl sx={{ m: 2, minWidth: 150 }}>
                <Stack direction="row" spacing={1}>
                  <Checkbox
                    checked={checked[2]}
                    value="0"
                    onChange={handleCheckboxChange(2)}
                  />
                  <Avatar
                    alt="off"
                    src="/assets/img/off.png"
                    style={{ marginTop: ".3rem" }}
                  />
                  <label style={{ marginTop: ".4rem" }}>
                    สถานะขาดการเชื่อมต่อ
                  </label>
                </Stack>
              </FormControl>
            </Grid>
          </Grid>

          <Grid item xl={4}>
            <Grid>
              <Card>
                <CardContent>
                  <GoogleMap
                    mapContainerStyle={{
                      width: "auto",
                      height: "31rem",
                    }}
                    zoom={8.5}
                    center={center}
                    mapContainerClassName="map-container"
                  >
                    {filterMap.map((position, index) => {
                      const validPosition: google.maps.LatLngLiteral = {
                        lat: position.lat ?? 0,
                        lng: position.lng ?? 0,
                      }

                      let markerOptions
                      if (
                        position.datetime &&
                        (new Date().getTime() -
                          new Date(position.datetime).getTime()) /
                          3600000 <
                          1
                      ) {
                        if (position.LampStatus === "ON") {
                          markerOptions = lightOn
                        } else if (position.LampStatus === "OFF") {
                          markerOptions = lightOff
                        } else {
                          markerOptions = markerOptionsOff
                        }
                      } else if (
                        position.datetime === null &&
                        position.LampStatus === null
                      ) {
                        markerOptions = markerOptionsOff
                      } else {
                        markerOptions = markerOptionsOff
                      }

                      return (
                        <Marker
                          key={index}
                          position={validPosition}
                          options={markerOptions}
                        />
                      )
                    })}
                  </GoogleMap>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      </Paperbase>
    </>
  )
}
