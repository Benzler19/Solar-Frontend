import * as React from "react";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Typography from "@mui/material/Typography";
import Grid from "@mui/material/Grid";
import ElectricBoltIcon from '@mui/icons-material/ElectricBolt';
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

export default function Current() {
  return (
    <>
        <Grid item xl={3}>
            <Card>
            <Tooltip disableFocusListener title="Current">
                <CardContent>
                  <Cardheader title={"กระแส"} />
                    <div style={{display:"flex"}}>
                        <ElectricBoltIcon/>&nbsp;&nbsp;220
                    </div>
                </CardContent>
            </Tooltip>
            </Card>
        </Grid>
    </>
  );
}
