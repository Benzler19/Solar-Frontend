import * as React from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import Tooltip from "@mui/material/Tooltip";
import { useEffect, useState } from "react";
import Paper from "@mui/material/Paper";
interface Project {
  project_id: string | undefined;
  project_name: string | undefined;
  address: string | undefined;
  contract: string | undefined;
  gateway_id: string | undefined;
  phase: string | undefined;
}

type Props = {
  title: string;
  selectedPhase: any;
};

const Cardheader = ({ title, selectedPhase }: Props) => {
  return (
    <Typography sx={{ fontSize: 12, fontWeight: "bold" }} color="text.secondary" gutterBottom>
      {title}
    </Typography>
  );
};

export default function SolarProject({ title, selectedPhase }: Props) {
  const [projectdata, setProjectData] = useState<Project[]>([]);
  const [isDataFetched, setIsDataFetched] = useState(false);
  const fetchdetail = async () => {
    const res_project = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/project`);
    const json_project: Project[] = await res_project.json();
    const del_test_site = json_project.filter((item: any) => item.project_id !== "6688");
    setProjectData(del_test_site);
  };

  useEffect(() => {
    if (!isDataFetched) {
      fetchdetail();
    }
  }, [isDataFetched]);

  const filteredProjects = projectdata.filter((project) => {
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
    <Paper sx={{ width: "100%" }}>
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
        <Tooltip disableFocusListener title="โครงการทั้งหมด">
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={6} xl={6}>
                <Cardheader title={"จำนวนโครงการทั้งหมด"} selectedPhase={selectedPhase} />
              </Grid>
              <Grid item xs={6} md={6} xl={6}>
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-end", // เปลี่ยนจาก "right" เป็น "flex-end"
                    fontSize: "8px",
                  }}
                >
                  {formattedDate}AM
                </div>
              </Grid>
              <Grid item xs={7} md={6} xl={6} sm={7} sx={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
                <div style={{ display: "flex", alignItems: "baseline" }}>
                  &nbsp;&nbsp;
                  <p style={{ fontSize: "28px", marginRight: "4px", marginTop: "2rem" }}>{filteredProjects.length.toLocaleString()}</p>
                  <p style={{ fontSize: "14px" }}>โครงการ</p>
                </div>
              </Grid>
              <Grid item xs={5} md={6} xl={6} sm={5} sx={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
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
                    src="/assets/img/data-management.png"
                    alt="Avatar 1"
                    style={{
                      width: "70px",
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
    </Paper>
  );
}
