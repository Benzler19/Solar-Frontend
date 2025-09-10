import * as React from "react";
import { useEffect, useState } from "react";
import Divider from "@mui/material/Divider";
import Drawer, { DrawerProps } from "@mui/material/Drawer";
import List from "@mui/material/List";
import Box from "@mui/material/Box";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import HomeIcon from "@mui/icons-material/Home";
import PeopleIcon from "@mui/icons-material/People";
import DnsRoundedIcon from "@mui/icons-material/DnsRounded";
import PermMediaOutlinedIcon from "@mui/icons-material/PhotoSizeSelectActual";
import MiscellaneousServicesIcon from '@mui/icons-material/MiscellaneousServices';
import PublicIcon from "@mui/icons-material/Public";
import MapIcon from "@mui/icons-material/Map";
import SettingsEthernetIcon from "@mui/icons-material/SettingsEthernet";
import SettingsInputComponentIcon from "@mui/icons-material/SettingsInputComponent";
import TimerIcon from "@mui/icons-material/Timer";
import SettingsIcon from "@mui/icons-material/Settings";
import PhonelinkSetupIcon from "@mui/icons-material/PhonelinkSetup";
import DashboardIcon from "@mui/icons-material/Dashboard";
import PersonIcon from "@mui/icons-material/Person";
import TungstenIcon from "@mui/icons-material/Tungsten";
import NotificationsIcon from "@mui/icons-material/Notifications";
import EmojiObjectsIcon from "@mui/icons-material/EmojiObjects";
import { useRouter } from "next/router";
import { signOut, useSession } from "next-auth/react";
import LogoutIcon from "@mui/icons-material/Logout";
import FactCheckIcon from "@mui/icons-material/FactCheck";
import ModeEditIcon from "@mui/icons-material/ModeEdit";
// import Router from "next/router";
import { Badge, IconButton } from "@mui/material";
import { Cookie, Notifications } from "@mui/icons-material";
import LoginIcon from "@mui/icons-material/Login";
import HistoryIcon from "@mui/icons-material/History";
import FileUploadIcon from '@mui/icons-material/FileUpload';
import { log } from "console";

interface LampData {
  ischecked: boolean;
  id?: string | undefined;
  Node_ID?: string | undefined;
  Dev_ID?: string | undefined;
  BatteryTemp?: number | any;
  LampVoltage?: number | any;
  LampCurrent?: number | any;
  LampPower?: number | any;
  LampStatus?: string | undefined;
  Brightness?: string | undefined;
  BatterySOC?: number | any;
  BatteryVolt?: string | undefined;
  minnute_time?: number | any;
  datetime?: string | undefined;
}

const categories = [
  {
    id: "Build",
    children: [
      {
        id: "Authentication",
        icon: <PeopleIcon />,
        active: true,
      },
      { id: "Database", icon: <DnsRoundedIcon /> },
      { id: "Storage", icon: <PermMediaOutlinedIcon /> },
      { id: "Hosting", icon: <PublicIcon /> },
      { id: "Functions", icon: <SettingsEthernetIcon /> },
      {
        id: "Machine learning",
        icon: <SettingsInputComponentIcon />,
      },
    ],
  },
  {
    id: "Quality",
    children: [
      { id: "Analytics", icon: <SettingsIcon /> },
      { id: "Performance", icon: <TimerIcon /> },
      { id: "Test Lab", icon: <PhonelinkSetupIcon /> },
    ],
  },
];

const item = {
  py: "2px",
  px: 3,
  color: "rgba(255, 255, 255, 0.7)",
  "&:hover, &:focus": {
    bgcolor: "rgba(255, 255, 255, 0.08)",
  },
};

const itemCategory = {
  boxShadow: "0 -1px 0 rgb(255,255,255,0.1) inset",
  py: 1.5,
  px: 3,
};

export default function Navigator(props: DrawerProps) {
  
  
  const session = useSession();
  const [notificationCount, setNotificationCount] = useState<LampData[]>([]);
  const [lampData, setLampData] = useState<LampData[]>([]);
  const fetchdetail = async () => {
    // const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/findMistake`);
    // const json = await res.json();
    const currentDateTime = new Date();
    // const updatedJsonWithIsChecked = json
    //   .map((item: LampData) => {
    //     if (item.datetime) {
    //       const itemDateTime = new Date(item.datetime);
    //       const timeDifference = currentDateTime.getTime() - itemDateTime.getTime();
    //       const hourDifference = timeDifference / (1000 * 60 * 60);
          
    //       return {
    //         ...item,
    //         ischecked: false,
    //         hourDifference: hourDifference,
    //       };
    //     }

    //     return null;
    //   })
    //   .filter((item: any) => item && item.hourDifference > 1);
    // setNotificationCount(updatedJsonWithIsChecked);
  };
  useEffect(() => {
    fetchdetail();
  }, []);

  const { ...other } = props;
  const router = useRouter();

  const handleLogout = async () => {
    await signOut();
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/logout`);
  };
  
  return (
    <Drawer variant="permanent" {...other}>
      <List disablePadding>
        <ListItem
          sx={{ ...item, ...itemCategory, fontSize: 22, color: "#fff" }}
        >
          <ListItemButton href="/index">Solar Street Light</ListItemButton>
        </ListItem>
        <Box sx={{ bgcolor: "#101F33" }}>
          {session.status === "unauthenticated" ? (
            <div>
              <ListItem disablePadding>
                <ListItemButton
                  selected={router.pathname == "/" ? true : false}
                  sx={item}
                  href="/"
                >
                  <ListItemIcon>
                    <PublicIcon />
                  </ListItemIcon>
                  <ListItemText>สำหรับประชาชนทั่วไป</ListItemText>
                </ListItemButton>
              </ListItem>
              <ListItem disablePadding>
                <ListItemButton
                  selected={router.pathname == "/login" ? true : false}
                  sx={item}
                  href="/login"
                >
                  <ListItemIcon>
                    <LoginIcon />
                  </ListItemIcon>
                  <ListItemText>เข้าสู่ระบบ</ListItemText>
                </ListItemButton>
              </ListItem>
            </div>
          ) : (
            <div>
              <ListItem disablePadding>
                <ListItemButton
                  selected={router.pathname == "/index" ? true : false}
                  sx={item}
                  href="/index"
                >
                  <ListItemIcon>
                    <HomeIcon />
                  </ListItemIcon>
                  <ListItemText>หน้าแรก</ListItemText>
                </ListItemButton>
              </ListItem>
              <ListItem disablePadding>
                <ListItemButton
                  selected={router.pathname == "/project" ? true : false}
                  sx={item}
                  href="/project"
                >
                  <ListItemIcon>
                    <FactCheckIcon />
                  </ListItemIcon>
                  <ListItemText>โครงการ</ListItemText>
                </ListItemButton>
              </ListItem>
              <ListItem disablePadding>
                <ListItemButton
                  selected={router.pathname == "/lamp" ? true : false}
                  sx={item}
                  href="/lamp"
                >
                  <ListItemIcon>
                    <TungstenIcon />
                  </ListItemIcon>
                  <ListItemText>ข้อมูลเสาไฟ</ListItemText>
                </ListItemButton>
              </ListItem>
              <ListItem disablePadding>
                <ListItemButton
                  selected={router.pathname == "/manage_lamp" ? true : false}
                  sx={item}
                  href="/manage_lamp"
                >
                  <ListItemIcon>
                    <EmojiObjectsIcon />
                  </ListItemIcon>
                  <ListItemText>จัดการเสาไฟ</ListItemText>
                </ListItemButton>
              </ListItem>
              {/* <ListItem disablePadding>
                <ListItemButton
                  selected={router.pathname === "/mistake"}
                  sx={item}
                  href="/mistake"
                >
                  <ListItemIcon>
                    
                    <Badge
                      badgeContent={notificationCount.length}
                      color="error"
                    >
                      <NotificationsIcon />
                    </Badge>
                   
                  </ListItemIcon>
                  <ListItemText>แจ้งเตือนความผิดพลาด</ListItemText>
                </ListItemButton>
              </ListItem> */}
              <ListItem disablePadding>
                <ListItemButton
                  selected={router.pathname == "/node" ? true : false}
                  sx={item}
                  href="/node"
                >
                  <ListItemIcon>
                    <ModeEditIcon />
                  </ListItemIcon>
                  <ListItemText>ข้อมูลเสา gateway</ListItemText>
                </ListItemButton>
              </ListItem>
              <ListItem disablePadding>
                <ListItemButton
                  selected={router.pathname == "/service" ? true : false}
                  sx={item}
                  href="/service"
                >
                  <ListItemIcon>
                    <MiscellaneousServicesIcon />
                  </ListItemIcon>
                  <ListItemText>เซอร์วิส</ListItemText>
                </ListItemButton>
              </ListItem>
              {session.data?.user?.role === "admin" ? (
                <ListItem disablePadding>
                  <ListItemButton
                    selected={router.pathname == "/users" ? true : false}
                    sx={item}
                    href="/users"
                  >
                    <ListItemIcon>
                      <PersonIcon />
                    </ListItemIcon>
                    <ListItemText>ข้อมูลผู้ใช้งาน</ListItemText>
                  </ListItemButton>
                </ListItem>
              ) : null}
              {/* {session.data?.user?.role === "admin" ? (
                <ListItem disablePadding>
                  <ListItemButton
                    selected={
                      router.pathname == "/performance-monitoring"
                        ? true
                        : false
                    }
                    sx={item}
                    href="/performance-monitoring"
                  >
                    <ListItemIcon>
                      <HistoryIcon />
                    </ListItemIcon>
                    <ListItemText>การตรวจสอบประสิทธิภาพ</ListItemText>
                  </ListItemButton>
                </ListItem>
              ) : null}
              {session.data?.user?.role === "admin" ? (
                <ListItem disablePadding>
                  <ListItemButton
                    selected={
                      router.pathname == "/flash_manage"
                        ? true
                        : false
                    }
                    sx={item}
                    href="/flash_manage"
                  >
                    <ListItemIcon>
                      <FileUploadIcon />
                    </ListItemIcon>
                    <ListItemText>แฟลชเสาไฟ</ListItemText>
                  </ListItemButton>
                </ListItem>
              ) : null} */}
              <ListItem disablePadding>
                <ListItemButton sx={item} onClick={handleLogout}>
                  <ListItemIcon>
                    <LogoutIcon />
                  </ListItemIcon>
                  <ListItemText>ออกจากระบบ</ListItemText>
                </ListItemButton>
              </ListItem>
            </div>
          )}

          <Divider sx={{ mt: 2 }} />
        </Box>
      </List>
    </Drawer>
  );
}
