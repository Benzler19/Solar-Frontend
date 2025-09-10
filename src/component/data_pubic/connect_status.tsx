import * as React from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import FlashOnIcon from "@mui/icons-material/FlashOn";
// import Tooltip from "@mui/material/Tooltip";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Router from "next/router";
import Avatar from "@mui/material/Avatar";

import { Chart as ChartJS, ArcElement, Legend, CategoryScale, LinearScale, BarElement, Title, Tooltip } from "chart.js";
import { Doughnut, Bar } from "react-chartjs-2";
// import ChartDataLabels from "chartjs-plugin-datalabels"

ChartJS.register(ArcElement, Legend);
ChartJS.register(CategoryScale, LinearScale, Title, BarElement, Tooltip);

const valueFormatter = (value: number) => `${value}mm`;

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
  datetime?: string | undefined;
  gateway_id?: string | undefined;
  phase?: string | undefined;
}

interface Connect {
  date_data: string;
  hour_data: number;
  countdata: number;
}

type Props = {
  title: String;
  selectedPhase: any;
  lampData: any;
};

const Cardheader = ({ title, selectedPhase }: Props) => {
  return (
    <Typography sx={{ fontSize: 12, fontWeight: "bold" }} color="text.secondary" gutterBottom>
      {title}
    </Typography>
  );
};
export default function ConnectStatus({ title, selectedPhase, lampData }: Props) {
  const [devices, setDevice] = useState<Device[]>([]);
  const [isDataFetched, setIsDataFetched] = useState(false);
  const [devicesOff, setDeviceOff] = useState<Device[]>([]);
  const [Phase, setPhase] = useState(0);
  const [connectData, setConnectData] = useState<Connect[]>([]);
  const fetchdetail = async () => {
    // const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/lamp_data_left`);
    // const json: Device[] = await res.json();
    const filteredData = lampData.filter((row: any) => {
      const datetime = new Date(row.datetime ?? "").getTime();
      return datetime && (new Date().getTime() - datetime) / 3600000 < 1;
    });
    setDevice(filteredData);
    const filteredDataOff = lampData.filter((row: any) => {
      const datetime = new Date(row.datetime ?? "").getTime();
      return !datetime || (new Date().getTime() - datetime) / 3600000 >= 1;
    });
    setDeviceOff(filteredDataOff);

    // if (selectedPhase) {
    //   const phase = json.filter((row) => row.phase === selectedPhase);
    //   setPhase(phase.length);
    //   const resConnect = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/connect_status`, {
    //     method: "POST",
    //     body: JSON.stringify({ data: selectedPhase }),
    //     headers: {
    //       "Access-Control-Allow-Origin": "*",
    //       "Content-Type": "application/json",
    //     },
    //   });
    //   const jsonConnect: Connect[] = await resConnect.json();
    //   setConnectData(jsonConnect);
    // } else {
    //   setPhase(json.length);
    //   const resConnect = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/connect_status`, {
    //     method: "POST",
    //     body: JSON.stringify({ data: selectedPhase }),
    //     headers: {
    //       "Access-Control-Allow-Origin": "*",
    //       "Content-Type": "application/json",
    //     },
    //   });
    //   const jsonConnect: Connect[] = await resConnect.json();
    //   setConnectData(jsonConnect);
    // }
  };
  const filteredProjects = devices.filter((project) => {
    return selectedPhase === "" || project.phase === selectedPhase;
  });
  const filteredProjectsOff = devicesOff.filter((project) => {
    return selectedPhase === "" || project.phase === selectedPhase;
  });
  useEffect(() => {
    if (!isDataFetched || selectedPhase && lampData) {
      fetchdetail();
    }
  }, [isDataFetched, selectedPhase, Phase, lampData]);
  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  });
  const hourHistory = currentDate.toLocaleString("en-US", {
    hour: "numeric",
    hour12: false,
  });
  const data = {
    labels: ["เสาไฟเชื่อมต่อ", "เสาไฟขาดการเชื่อมต่อ"],
    datasets: [
      {
        label: "จำนวน",
        data: [filteredProjects.length, filteredProjectsOff.length],
        backgroundColor: ["rgb(54, 162, 235)", "rgb(255, 99, 132)", ],
        borderColor: ["rgb(54, 162, 235)", "rgba(255, 99, 132, 1)",],
        borderWidth: 1,
      },
    ],
  };

  // const labels = Array.from({ length: 7 }, (_, index) => {
  //   const pastDate = new Date(currentDate);
  //   pastDate.setDate(currentDate.getDate() - index);
  //   const day = String(pastDate.getDate()).padStart(2, '0');
  //   const month = String(pastDate.getMonth() + 1).padStart(2, '0');
  //   return `${day}/${month}`;
  // });

  // const labels = Array.from({ length: 7 }, (_, index) => {
  //   const pastDate = new Date(currentDate);
  //   pastDate.setHours(currentDate.getHours() - index);
  //   const label = pastDate.toLocaleTimeString("en-US", {
  //     hour: "numeric",
  //     hour12: false,
  //   });
  //   return label + ":00";
  // });
  // labels.reverse();
  // data.labels = labels;
  // data.datasets.forEach((dataset) => {
  //   dataset.data.reverse();
  // });

  return (
    <div
      style={{
        height: "100%",
      }}
    >
      <Card
        style={{
          // height: "45vh",
          height: "100%",
        }}
      >
        {/* <Tooltip disableFocusListener title="สถานะการเชื่อมต่อ"> */}
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={5} md={5} sm={5}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "flex-start",
                    width: window.innerWidth >= 768 && window.innerWidth <= 992 ? "95%" : "",
                    height: window.innerWidth >= 768 && window.innerWidth <= 992 ? "95%" : "",
                  }}
                >
                  {/* {" "} */}
                  <Doughnut
                    data={data}
                    options={{
                      cutout: "60%",
                      plugins: {
                        legend: {
                          display: false,
                        },
                      },
                    }}
                  />
                </div>
              </Grid>

              <Grid item xs={7} md={7} sm={7}>
                <Cardheader title={"สถานะการเชื่อมต่อ"} selectedPhase={selectedPhase} lampData={lampData}/>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <p style={{ fontSize: "12px" }}>จำนวนเสาไฟเชื่อมต่อ</p>
                  <p
                    style={{ fontSize: "22px", marginRight: "4px", cursor: "pointer" }}
                    onClick={(e) => {
                      Router.push({
                        pathname: "/manage_lamp",
                        query: { type: "connect", selectedPhase: selectedPhase },
                      });
                    }}
                  >
                    {filteredProjects.length.toLocaleString()}
                  </p>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <p style={{ fontSize: "12px" }}>จำนวนเสาไฟขาดการเชื่อมต่อ</p>
                  <p
                    style={{ fontSize: "22px", marginRight: "4px", cursor: "pointer" }}
                    onClick={(e) => {
                      Router.push({
                        pathname: "/manage_lamp",
                        query: { type: "disconnect", selectedPhase: selectedPhase },
                      });
                    }}
                  >
                    {filteredProjectsOff.length.toLocaleString()}
                  </p>
                </div>

                {/* <div style={{ display: "flex", justifyContent: "center", alignItems: "center", marginTop: "10px" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1 }}>
                    <p style={{ fontSize: "12px" }}>( โคมไฟ )</p>
                    <p
                      style={{ fontSize: "22px", marginRight: "4px", cursor: "pointer" }}
                      onClick={() => {
                        Router.push({
                          pathname: "/manage_lamp",
                          query: { type: "disconnect_lamp", selectedPhase: selectedPhase },
                        });
                      }}
                    >
                      {(
                        filteredProjectsOff.length -
                        filteredProjectsOff.filter((device) => device.device_id && device.device_id.includes("Gateway")).length
                      ).toLocaleString()}
                    </p>
                  </div>

                  <div style={{ width: "1px", backgroundColor: "#ccc", height: "50px", margin: "0 15px" }}></div>

                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1 }}>
                    <p style={{ fontSize: "12px" }}>( Gateway )</p>
                    <p
                      style={{ fontSize: "22px", marginRight: "4px", cursor: "pointer" }}
                      onClick={() => {
                        Router.push({
                          pathname: "/manage_lamp",
                          query: { type: "disconnect_gateway", selectedPhase: selectedPhase },
                        });
                      }}
                    >
                      {filteredProjectsOff.filter((device) => device.device_id && device.device_id.includes("Gateway")).length.toLocaleString()}
                    </p>
                  </div>
                </div> */}
              </Grid>

              {/* <Grid item xs={12} md={12} sm={12}>
                <Bar
                  options={{
                    responsive: true,
                    scales: {
                      y: {
                        beginAtZero: true,
                        position: "top", // Change this to a valid position value
                        title: {
                          display: true,
                          text: "(จำนวนเสา)",
                          font: {
                            size: 14,
                          },
                        },
                      },
                    },
                    plugins: {
                      legend: {
                        position: "top" as const,
                        display: false,
                      },
                      title: {
                        display: true,
                      },
                    },
                  }}
                  data={dataBar}
                  height={window.innerWidth >= 768 && window.innerWidth <= 992 ? "90%" : undefined}
                />
              </Grid> */}
            </Grid>
          </CardContent>
        {/* </Tooltip> */}
      </Card>
    </div>
  );
}
