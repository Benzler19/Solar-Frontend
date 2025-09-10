import * as React from "react"
import Button from "@mui/material/Button"
import CssBaseline from "@mui/material/CssBaseline"
import TextField from "@mui/material/TextField"
import Link from "@mui/material/Link"
import Grid from "@mui/material/Grid"
import Box from "@mui/material/Box"
import Typography from "@mui/material/Typography"
import Container from "@mui/material/Container"
import { createTheme, ThemeProvider } from "@mui/material/styles"
import { useState, useEffect } from "react"
import { signIn } from "next-auth/react"

import { useSession } from "next-auth/react"
import { useRouter } from "next/router"
import Alert from "@mui/material/Alert"
function Copyright() {
  return (
    <Typography variant="body2" color="text.secondary" align="center">
      {'Copyright © '}
      <Link color="inherit" href="https://www.thaiakitech.com/">
        - SSL web Application | v.2.3.0.4 | Power by Thai Akitech Pro | Production
      </Link>{' '}
      {new Date().getFullYear()}.
    </Typography>
  );
}

const theme = createTheme()

interface Usertype {
  username?: string
  password?: string
}

export default function SignIn() {
  const [data, setData] = useState({ username: "", password: "" })
  const [users, setUsers] = useState()
  const session = useSession()
  const router = useRouter()
  // const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const res = await signIn("credentials", {
      username: data.username,
      password: data.password,
      callbackUrl: `${window.location.origin}/login`,
      redirect: true,
      // callbackUrl: `/`
    })
  }
  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setData({ ...data, username: event.target.value })
  }
  const handlepasswordChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setData({ ...data, password: event.target.value })
  }

  const [showError, setShowError] = useState(false)

  useEffect(() => {
    const { error, message, status } = router.query
    if (error && message) {
      console.log(`Error: ${error}, Message: ${message}, Status: ${status}`)
      if (status === "400") {
        setShowError(true)
      }
    }
  }, [router.query])
  return (
    <ThemeProvider theme={theme}>
      <Container component="main" maxWidth="xs">
        <CssBaseline />
        <Box
          sx={{
            marginTop: 8,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <img
            src="/assets/img/abg.png"
            style={{
              width: "150px",
              height: "150px",
              marginRight: "10px",
            }}
          />
          <Typography component="h1" variant="h5" sx={{ color: "#000" }}>
            Solar Street Light
          </Typography>
          <Box
            component="form"
            onSubmit={handleSubmit}
            noValidate
            sx={{ mt: 1 }}
          >
            <TextField
              margin="normal"
              required
              fullWidth
              id="Username"
              label="Username"
              name="Username"
              autoComplete="Username"
              autoFocus
              onChange={handleInputChange}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              autoComplete="current-password"
              onChange={handlepasswordChange}
            />
            {showError && (
              <Alert variant="outlined" severity="error">
                Username หรือ Password ไม่ถูกต้อง!
              </Alert>
            )}
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
            >
              เข้าสู่ระบบ
            </Button>
          </Box>
        </Box>
        <Copyright />
      </Container>
    </ThemeProvider>
  )
}
