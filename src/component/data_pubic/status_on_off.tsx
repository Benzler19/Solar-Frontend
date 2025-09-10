import * as React from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import FlashOnIcon from "@mui/icons-material/FlashOn";
import Tooltip from "@mui/material/Tooltip";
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
  LampStatus?: string | undefined;
  phase?: string | undefined;
}

type Props = {
  title: String;
  selectedPhase: any;
  lampData: any;
};
interface Connect {
  date_data: string;
  hour: number;
  countdata: number;
}

const Cardheader = ({ title, selectedPhase }: Props) => {
  return (
    <Typography sx={{ fontSize: 12, fontWeight: "bold" }} color="text.secondary" gutterBottom>
      {title}
    </Typography>
  );
};

export default function StatusOnOff({ title, selectedPhase, lampData }: Props) {
  const [devices, setDevice] = useState<Device[]>([]);
  const [isDataFetched, setIsDataFetched] = useState(false);
  const [devicesOff, setDeviceOff] = useState<Device[]>([]);
  const [dataStatusOff, setDataStatusOff] = useState<Device[]>([]);
  const [connectData, setConnectData] = useState<Connect[]>([]);
  const [connectDataStatus, setConnectDataStatus] = useState<Connect[]>([]);
  const [connectDataOff, setConnectDataOff] = useState<Connect[]>([]);
  const [deviceAll, setDeviceAll] = useState<Device[]>([]);
  const [json, setJson] = useState<Device[]>([]);  // เพิ่มตัวแปร json เพื่อเก็บข้อมูลต้นฉบับ
  const [phase, setPhase] = useState(0);
  const fetchdetail = async () => {
    let now = new Date().getTime();
    // const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/lamp_data_left`);
    // const jsonData: Device[] = await res.json();
    // setJson(jsonData);  // เก็บข้อมูลต้นฉบับไว้ใน state
    // const filteredData = json.filter(
    //   (row) => (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 <= 24 && row.LampStatus === "ON"
    // );
    // setDevice(filteredData);

    // const filteredDataOff = json.filter(
    //   (row) => (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 <= 24 && row.LampStatus === "OFF"
    // );
    // setDeviceOff(filteredDataOff);

    // const filteredDataAll = jsonData.filter((row) => (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 <= 168);
    // setDeviceAll(filteredDataAll);

    // const filteredDataStatusOff = jsonData.filter(
    //   (row) => (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 > 168 || row.datetime === null
    // );
    // setDataStatusOff(filteredDataStatusOff);

    // const convertOnToOff = jsonData.map((row) => {
    //   let date = new Date(row.datetime ?? "");
    //   let status = row.LampStatus;
    //   let oneDayAgo = now - 3600000 * 24;
    //   let currentHour = new Date(now).getHours();
    //   if (row.LampStatus == "ON") {
    //     if (currentHour >= 6 && currentHour < 18) {
    //       status = "OFF";
    //     }
    //   }
    //   return { ...row, LampStatus: status };
    // });

    // const deviceOff = convertOnToOff.filter((row) => row.LampStatus === "OFF" && (now - new Date(row.datetime ?? "").getTime()) / 3600000 < 1);

    // const deviceOn = convertOnToOff.filter((row) => row.LampStatus === "ON" && (now - new Date(row.datetime ?? "").getTime()) / 3600000 < 1);

    const deviceOff = lampData.filter((row: any) => row.LampStatus === "OFF" && (now - new Date(row.datetime ?? "").getTime()) / 3600000 < 1);

    const deviceOn = lampData.filter((row: any) => row.LampStatus === "ON" && (now - new Date(row.datetime ?? "").getTime()) / 3600000 < 1);

    setDevice(deviceOn);
    setDeviceOff(deviceOff);

  };
  const filteredProjects = devices.filter((project) => {
    return selectedPhase === "" || project.phase === selectedPhase;
  });
  const filteredProjectsOff = devicesOff.filter((project) => {
    return selectedPhase === "" || project.phase === selectedPhase;
  });
  const filteredProjectsAll = deviceAll.filter((project) => {
    return selectedPhase === "" || project.phase === selectedPhase;
  });
  const filtereStatusOff = dataStatusOff.filter((project) => {
    return selectedPhase === "" || project.phase === selectedPhase;
  });

  useEffect(() => {
    if (!isDataFetched || selectedPhase && lampData) {
      fetchdetail();
    }
  }, [isDataFetched, selectedPhase, lampData]);
  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  });

  const data = {
    labels: ["เสาไฟเปิด", "เสาไฟปิด"],
    datasets: [
      {
        label: "จำนวน",
        data: [filteredProjects.length, filteredProjectsOff.length],
        backgroundColor: [  "rgb(54, 162, 235)", "#FFA200", ],
        borderColor: [ "rgba(54, 162, 235, 1)", "#FFA200",],
        borderWidth: 1,
      },
    ],
  };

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
  // const datasetData = labels.map((label) => {
  //   const matchingHour = connectData.find((item) => item.hour == parseInt(label));
  //   return matchingHour ? matchingHour.countdata : 0;
  // });

  // const datasetDataOff = labels.map((label) => {
  //   const matchingHour = connectData.find((item) => item.hour == parseInt(label));
  //   return matchingHour ? phase - matchingHour.countdata : 0;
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
        {/* <Tooltip disableFocusListener title="สถานะการเปิด / ปิด ไฟ"> */}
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
                <Cardheader title={"สถานะการเปิด / ปิด ไฟ"} selectedPhase={selectedPhase} lampData={lampData}/>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                  }}
                >
                  <p style={{ fontSize: "12px" }}>จำนวนเสาไฟเปิด</p>
                  <p
                    style={{ fontSize: "22px", marginRight: "4px", cursor: "pointer" }}
                    // onClick={(e) => {
                    //   Router.push({
                    //     pathname: "/manage_lamp",
                    //     query: { type: "connect-and-on", selectedPhase: selectedPhase },
                    //   });
                    // }}
                  >
                     {filteredProjects.length.toLocaleString()}
                  </p>
                  <p style={{ fontSize: "12px" }}>จำนวนเสาไฟปิด</p>
                  <p
                    style={{ fontSize: "22px", marginRight: "4px", cursor: "pointer" }}
                    // onClick={(e) => {
                    //   Router.push({
                    //     pathname: "/manage_lamp",
                    //     query: { type: "connect-and-off", selectedPhase: selectedPhase },
                    //   });
                    // }}
                  >
                     {filteredProjectsOff.length.toLocaleString()}
                  </p>
                </div>
              </Grid>
            </Grid>
          </CardContent>
        {/* </Tooltip> */}
      </Card>
    </div>
  );
}