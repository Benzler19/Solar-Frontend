import * as React from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import Tooltip from "@mui/material/Tooltip";
import { useEffect, useState } from "react";
// import Router from "next/router"

interface Device {
  ischecked: boolean;
  uuid?: string | undefined;
  project_id?: string | undefined;
  device_id?: string | undefined;
  device_topic?: string | undefined;
  device_type_id?: string | undefined;
  device_district?: string | undefined;
  device_lat?: string | undefined;
  device_lng?: string | undefined;
  device_brightness?: string;
  device_status?: boolean;
  power_status?: boolean;
  gateway_id: string | undefined;
  phase: string | undefined;
  number: number;
}
interface StateObject {
  numberCount: number;
}
type Props = {
  title: String;
  selectedPhase: any;
};

const Cardheader = ({ title, selectedPhase }: Props) => {
  return (
    <Typography sx={{ fontSize: 12, fontWeight: "bold" }} color="text.secondary" gutterBottom>
      {title}
    </Typography>
  );
};

export default function SolarCount({ title, selectedPhase }: Props) {
  const [devices, setDevice] = useState<Device[]>([]);
  const [state, setState] = useState<StateObject>({
    numberCount: 0,
  });
  const fetchdetail = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/lamp_data_left`);
    const json: Device[] = await res.json();
    setDevice(json);
    // const number = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/number_of_light`, {
    //   method: "POST",
    //   body: JSON.stringify({ phase: selectedPhase }),
    //   headers: {
    //     "Access-Control-Allow-Origin": "*",
    //     "Content-Type": "application/json",
    //   },
    // })
    // const numberCount: Device[] = await number.json()
    // setState({ ...state, numberCount: numberCount[0].number ?? 0 })
  };

  useEffect(() => {
    fetchdetail();
  }, [selectedPhase]);

  const filteredProjects = devices.filter((project) => {
    return selectedPhase === "" || project.phase === selectedPhase;
  });

  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  });

  return (
    <div
      style={{
        height: "100%",
      }}
    >
      <Card
        sx={{
          // height: "20vh",
          height: "100%",
          // height: {
          //   xs: "100%",
          //   sm: "17vh",
          //   md: "20vh",
          // },
        }}
      >
        <Tooltip disableFocusListener title="จำนวนเสาไฟทั้งหมด">
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={6} md={6}>
                <Cardheader title={"จำนวนเสาไฟทั้งหมด"} selectedPhase={selectedPhase} />
              </Grid>
              <Grid item xs={6} md={6}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "right",
                    fontSize: "8px",
                  }}
                >
                  {formattedDate}AM
                </div>
              </Grid>
              <Grid item xs={7} md={7} sx={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
                <div style={{ display: "flex", alignItems: "baseline" }}>
                  &nbsp;&nbsp;
                  <p style={{ fontSize: "22px", marginRight: "4px", marginTop: "2rem" }}>
                    {filteredProjects.length.toLocaleString()}
                  </p>
                  <p style={{ fontSize: "14px" }}>เสาไฟ</p>
                </div>
              </Grid>
              <Grid item xs={5} md={5} sx={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    height: "100%",
                    marginTop: "1rem",
                  }}
                >
                  <img
                    src="/assets/img/street-light2.png"
                    alt="Avatar 1"
                    style={{
                      width: "100px",
                      height: "60px",
                      marginRight: "10px",
                    }}
                  />
                </div>
              </Grid>
            </Grid>
          </CardContent>
        </Tooltip>
      </Card>
    </div>
  );
}
