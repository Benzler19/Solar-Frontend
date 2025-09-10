import * as React from "react"
import Card from "@mui/material/Card"
import CardContent from "@mui/material/CardContent"
import Typography from "@mui/material/Typography"
import Grid from "@mui/material/Grid"
import SignalWifi4BarIcon from '@mui/icons-material/SignalWifi4Bar';
import Tooltip from "@mui/material/Tooltip"
import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import Router from "next/router"
interface Node {
    datetime?: null | any
    Node_ID?: string | undefined
    operater?: string | undefined
    ipaddress?: string | undefined
    ccid?: string | undefined
    gps?: string | undefined
    rssi?: string | undefined
    ReadSim?: null | any
    status?: null | any
  }
type Props = {
  title: String
}

const Cardheader = ({ title }: Props) => {

  return (
    <Typography
      sx={{ fontSize: 20, fontWeight: "bold" }}
      color="text.secondary"
      gutterBottom
    >
      {title}
    </Typography>
  )
}

export default function GateWayOff() {
  const [node, setNode] = useState<Node[]>([])
  const fetchdetail = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/nodedata`)
    const json = await res.json()

    const currentDateTime = new Date()
    const updatedJsonWithIsChecked = json
    .map((item: Node) => {
      if (item.datetime) {
        const itemDateTime = new Date(item.datetime)
        const timeDifference = currentDateTime.getTime() - itemDateTime.getTime()
        const hourDifference = timeDifference / (1000 * 60 * 60)

        return {
          ...item,
          ischecked: false,
          hourDifference: hourDifference,
        }
      }

      return null
    })
    .filter((item: any) => item && item.hourDifference <= 1)
    setNode(updatedJsonWithIsChecked)
  }
  useEffect(() => {
    fetchdetail()
  }, [])
  return (
    <>
      <Grid item xl={3}>
        <Card>
          <Tooltip disableFocusListener title="Gate Way ออนไลน์ทั้งหมด">
            <CardContent>
              <Cardheader title={"Gate Way ออนไลน์ทั้งหมด"} />
              <div style={{ display: "flex" }}>
                <SignalWifi4BarIcon />
                &nbsp;&nbsp;{node.length}
              </div>
            </CardContent>
          </Tooltip>
        </Card>
      </Grid>
    </>
  )
}
