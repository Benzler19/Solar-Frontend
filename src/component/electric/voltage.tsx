import * as React from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import FlashOnIcon from '@mui/icons-material/FlashOn';
import Tooltip from '@mui/material/Tooltip';

type Props = {
  title: String;
};

const Cardheader = ({ title }: Props) => {
  return (
    <Typography sx={{ fontSize: 20 , fontWeight:"bold" }} color="text.secondary" gutterBottom>
      {title}
    </Typography>
  );
};

export default function Voltage() {
  return (
    <>
        <Grid item xl={3}>
            <Card>
            <Tooltip disableFocusListener title="Voltage">
                <CardContent>
                  <Cardheader title={"แรงดัน"} />
                    <div style={{display:"flex"}}>
                        <FlashOnIcon/>&nbsp;&nbsp;220
                    </div>
                </CardContent>
          </Tooltip>

            </Card>
        </Grid>
    </>
  );
}
