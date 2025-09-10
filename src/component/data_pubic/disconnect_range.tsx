import * as React from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import FlashOnIcon from "@mui/icons-material/FlashOn";
import Tooltip from "@mui/material/Tooltip";
import Stack from "@mui/material/Stack";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import Router from "next/router";
import Avatar from "@mui/material/Avatar";

import { Chart as ChartJS, ArcElement, Legend, CategoryScale, LinearScale, BarElement, Title } from "chart.js";
import { Doughnut, Bar } from "react-chartjs-2";
// import ChartDataLabels from "chartjs-plugin-datalabels"

ChartJS.register(ArcElement, Legend);
ChartJS.register(CategoryScale, LinearScale, Title, BarElement);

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

type Props = {
  title: String;
  selectedPhase: any;
  lampData: any;
};

const Cardheader = ({ title, selectedPhase }: Props) => {
  return (
    <Typography sx={{ fontSize: 12, fontWeight: "bold", display: "flex", justifyContent: "center" }} color="text.secondary" gutterBottom>
      {title}
    </Typography>
  );
};
export default function DisconnectRange({ title, selectedPhase, lampData }: Props) {
  const [isDataFetched, setIsDataFetched] = useState(false);
  const [online, setOnline] = useState<Device[]>([]);
  const [offlineHour, setOfflineHour] = useState<Device[]>([]);
  const [offlineDay, setOfflineDay] = useState<Device[]>([]);
  const [offlineWeek, setOfflineWeek] = useState<Device[]>([]);
  const [Phase, setPhase] = useState(0);
  const fetchdetail = async () => {
    // const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/lamp_data_left`);
    // const json: Device[] = await res.json();
    const filteredOnline = lampData.filter((row: any) => {
      const datetime = new Date(row.datetime ?? "").getTime();
      return datetime && (new Date().getTime() - datetime) / 3600000 < 1;
    });
    setOnline(filteredOnline);
    const filteredHour = lampData.filter((row: any) => {
      const datetime = new Date(row.datetime ?? "").getTime();
      return datetime && (new Date().getTime() - datetime) / 3600000 >= 1 && (new Date().getTime() - datetime) / 3600000 < 24;
    });
    setOfflineHour(filteredHour);
    const filteredDay = lampData.filter((row: any) => {
      const datetime = new Date(row.datetime ?? "").getTime();
      return datetime && (new Date().getTime() - datetime) / 3600000 >= 24 && (new Date().getTime() - datetime) / 3600000 < 168;
    });
    setOfflineDay(filteredDay);
    const filteredWeek = lampData.filter((row: any) => {
      const datetime = new Date(row.datetime ?? "").getTime();
      return !datetime || (new Date().getTime() - datetime) / 3600000 >= 168;
    });
    setOfflineWeek(filteredWeek);
  };
  const filteredOnline = online.filter((project) => {
    return selectedPhase === "" || project.phase === selectedPhase;
  });
  const filteredOfflineHour = offlineHour.filter((project) => {
    return selectedPhase === "" || project.phase === selectedPhase;
  });
  const filteredOfflineDay = offlineDay.filter((project) => {
    return selectedPhase === "" || project.phase === selectedPhase;
  });
  const filteredOfflineWeek = offlineWeek.filter((project) => {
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
    labels: ["Red", "Blue"],
    datasets: [
      {
        label: "# of Votes",
        data: [filteredOfflineHour.length, filteredOfflineDay.length],
        backgroundColor: ["rgb(255, 99, 132)", "rgb(54, 162, 235)"],
        borderColor: ["rgba(255, 99, 132, 1)", "rgba(54, 162, 235, 1)"],
        borderWidth: 1,
      },
    ],
  };

  const labels = Array.from({ length: 7 }, (_, index) => {
    const pastDate = new Date(currentDate);
    pastDate.setHours(currentDate.getHours() - index);
    const label = pastDate.toLocaleTimeString("en-US", {
      hour: "numeric",
      hour12: false,
    });
    return label + ":00";
  });
  labels.reverse();
  data.labels = labels;
  data.datasets.forEach((dataset) => {
    dataset.data.reverse();
  });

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
        {/* <Tooltip disableFocusListener title="การขาดการเชื่อมต่อของโคมไฟ"> */}
          <CardContent>
            <Grid container spacing={2}>
              {/* <Grid item xs={5} md={5} sm={5}>
       
              </Grid> */}

              <Grid item xs={12} md={12} sm={12}>
                <Cardheader title={"การขาดการเชื่อมต่อของโคมไฟ"} selectedPhase={selectedPhase} lampData={lampData}/>
                <div>
                  <img src="/assets/img/solar.png" alt="solar" />
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center", 
                  }}
                >
                  <img src="/assets/img/lamp-green.png" alt="solar" style={{ width: "25px", height: "25px", marginRight: "20px", marginLeft: "-60px" }} />
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                    }}
                  >
                    <p style={{ fontSize: "12px" }}>จำนวนการเชื่อมต่อปกติ</p>
                    <p
                      style={{ fontSize: "22px", marginRight: "4px", cursor: "pointer" }}
                      onClick={(e) => {
                        Router.push({
                          pathname: "/manage_lamp",
                          query: { type: "lamp_online", selectedPhase: selectedPhase },
                        });
                      }}
                    >
                      {filteredOnline.length.toLocaleString()}
                    </p>
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center", 
                  }}
                >
                  <img src="/assets/img/lamp-yellow.png" alt="solar" style={{ width: "25px", height: "25px", marginRight: "20px", marginLeft: "-60px" }} />
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <p style={{ fontSize: "12px" }}>จำนวนขาดการสื่อสารชั่วขณะ</p>
                  <p
                    style={{ fontSize: "22px", marginRight: "4px", cursor: "pointer" }}
                    onClick={(e) => {
                      Router.push({
                        pathname: "/manage_lamp",
                        query: { type: "hour", selectedPhase: selectedPhase },
                      });
                    }}
                  >
                    {filteredOfflineHour.length.toLocaleString()}
                  </p>
                </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center", 
                  }}
                >
                  <img src="/assets/img/on.png" alt="solar" style={{ width: "25px", height: "25px", marginRight: "20px", marginLeft: "-60px" }} />
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <p style={{ fontSize: "12px" }}>จำนวนขาดการเชื่อมต่อเกิน 1 วัน</p>
                  <p
                    style={{ fontSize: "22px", marginRight: "4px", cursor: "pointer" }}
                    onClick={(e) => {
                      Router.push({
                        pathname: "/manage_lamp",
                        query: { type: "day", selectedPhase: selectedPhase },
                      });
                    }}
                  >
                    {filteredOfflineDay.length.toLocaleString()}
                  </p>
                </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center", 
                  }}
                >
                  <img src="/assets/img/lamp-red.png" alt="solar" style={{ width: "25px", height: "25px", marginRight: "20px", marginLeft: "-60px" }} />
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <p style={{ fontSize: "12px" }}>จำนวนขาดการเชื่อมต่อเกิน 1 สัปดาห์</p>
                  <p
                    style={{ fontSize: "22px", marginRight: "4px", cursor: "pointer" }}
                    onClick={(e) => {
                      Router.push({
                        pathname: "/manage_lamp",
                        query: { type: "disconnect", selectedPhase: selectedPhase },
                      });
                    }}
                  >
                    {filteredOfflineWeek.length.toLocaleString()}
                  </p>
                </div>
                </div>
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
