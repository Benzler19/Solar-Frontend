import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import MenuIcon from '@mui/icons-material/Menu';
import Toolbar from '@mui/material/Toolbar';
import { useState, useEffect } from "react"


const lightColor = 'rgba(255, 255, 255, 0.7)';

interface HeaderProps {
  onDrawerToggle: () => void;
}

export default function Header(props: HeaderProps) {
  const { onDrawerToggle } = props;
  const [currentTime, setCurrentTime] = useState("")

  useEffect(() => {
    const interval = setInterval(() => {
      const date = new Date()
      const formattedTime = `${date
        .getDate()
        .toString()
        .padStart(
          2,
          "0"
        )}-${(date.getMonth() + 1)
        .toString()
        .padStart(2, "0")}-${date.getFullYear()+543}  ${date.getHours()}:${date.getMinutes()}:${date.getSeconds()}`
      setCurrentTime(formattedTime)
    }, 1000)
  
    return () => {
      clearInterval(interval)
    }
  }, [])
  return (
    <React.Fragment>
      <AppBar color="primary" position="sticky" elevation={0}>
        <Toolbar>
          <Grid container spacing={1} alignItems="center">
            <Grid sx={{ display: { sm: 'block', xs: 'block', md: 'none' } }} item>
              <IconButton
                color="inherit"
                aria-label="open drawer"
                onClick={onDrawerToggle}
                edge="start"
              >
                <MenuIcon />
              </IconButton>
            </Grid>
            <label style={{fontSize:"20px", height:'1.5rem',fontWeight:'bold'}}>โครงการเสาไฟอัจฉริยะ</label>
            <Grid item xs />
            <Grid item>
              <IconButton color="inherit" sx={{ p: 0.1, backgroundColor: 'white' }}>
                <Avatar src="/assets/img/abg.png" alt="My Avatar" />
              </IconButton>
            </Grid>
          </Grid>
        </Toolbar>
      </AppBar>
    </React.Fragment>
  );
}