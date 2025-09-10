import React from "react";
import { useState, useEffect } from "react";
import Paperbase from "@/component/layout";
import Router from "next/router";

import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardActions from "@mui/material/CardActions";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";
import Typography from "@mui/material/Typography";
import { useTheme } from "@mui/material/styles";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableFooter from "@mui/material/TableFooter";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import FirstPageIcon from "@mui/icons-material/FirstPage";
import KeyboardArrowLeft from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRight from "@mui/icons-material/KeyboardArrowRight";
import LastPageIcon from "@mui/icons-material/LastPage";
import TableHead from '@mui/material/TableHead';
import AddIcon from '@mui/icons-material/Add';
import { useSession } from "next-auth/react";
import Swal from "sweetalert2"
import Divider from '@mui/material/Divider';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Grid from "@mui/material/Grid";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";

interface Users {
  firstname?: string;
  lastname?: string;
  uuid?: String;
  email?: string;
  username?: string;
  password?: string;
  token?: string;
  role?: string;
}
export default function Index() {
  const session = useSession();
  const session_role_id = session?.data?.user?.role_id;
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [users, setUser] = useState<Users[]>([]);
  // const [deleteId, setDeleteId] = useState([]);
  const [deleteId, setDeleteId] = useState<string>("");
  const [open, setOpen] = React.useState(false);

  const fetchdata = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/user`);
    const json = await res.json();
    setUser(json);
  }

  const titlepage = { indexpage: "หน้าแรก", pagename: "ข้อมูลผู้ใช้งาน" }

  useEffect(() => {
    if (session.status === "unauthenticated") {
      Router.replace("/login");
    }
    fetchdata();
  }, [session.status]);

  const handleClickOpen = (id: string) => {
    setOpen(true);
    setDeleteId(id);
  };

  const handleClose = () => {
    setOpen(false);
  };
  const ondelete = async (id: any) => {
    // setOpen(false);
    console.log(id);
    Swal.fire({
      title: 'ลบข้อมูล',
      text: 'คุณต้องการที่จะลบข้อมูลหรือไม่',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'ตกลง',
      cancelButtonText: 'ยกเลิก',
      reverseButtons: true,
    }).then(async (res) => {
      if (res.isConfirmed) {
        try {
          const response = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/user/${id}`,

            {
              method: 'DELETE',
              headers: {
                'Access-Control-Allow-Origin': '*',
                'Content-Type': 'application/json',
              },
            }
          );
          console.log(response);


          if (response) {
            Swal.fire({
              title: 'ลบข้อมูลสำเร็จ !',
              text: '',
              icon: 'success',
            });
            fetchdata();
            // window.location.href = "/users";
          } else {
            Swal.fire({
              title: 'เกิดข้อผิดพลาด !',
              text: 'ไม่สามารถดำเนินการได้ !',
              icon: 'error',
            });
          }
        } catch (error) {
          Swal.fire({
            title: 'เกิดข้อผิดพลาด !',
            text: 'ไม่สามารถดำเนินการได้ !',
            icon: 'error',
          });
        }
      }
    });
  };

  // Avoid a layout jump when reaching the last page with empty rows.
  const emptyRows =
    page > 0 ? Math.max(0, (1 + page) * rowsPerPage - users.length) : 0;

  const handleChangePage = (
    event: React.MouseEvent<HTMLButtonElement> | null,
    newPage: number
  ) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };
  return (
    <Paperbase>
      <Breadcrumbs aria-label="breadcrumb">
        <Link underline="hover" color="inherit" href="/">
          {titlepage.indexpage}
        </Link>
        <Typography color="text.primary">{titlepage.pagename}</Typography>
      </Breadcrumbs>
      <Paper sx={{ width: '100%' }}>
        <Card>
          <CardContent>
            <TableContainer>
              <Grid container spacing={1} sx={{ marginTop: ".5rem" }}>
                <Grid item xl={6} sx={{ textAlign: "left" }}>
                  <Button size="small" variant="contained" onClick={() => { Router.push('users/create') }}>
                    <AddIcon></AddIcon>
                    เพิ่มข้อมูล
                  </Button>
                </Grid>
              </Grid>

              <CardContent>
                <Table stickyHeader aria-label="sticky table">
                  <TableHead>
                    <TableRow>
                      <TableCell align="center">ลำดับ</TableCell>
                      <TableCell>ชื่อ</TableCell>
                      <TableCell align="center">นามสกุล</TableCell>
                      <TableCell align="center">อีเมล</TableCell>
                      <TableCell align="center">Username</TableCell>
                      <TableCell align="center">ระดับ</TableCell>
                      <TableCell align="center">จัดการ</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {(rowsPerPage > 0
                      ? users.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      : users
                    ).map((row, index) => (
                      <TableRow key={index}>
                        <TableCell align="center">
                          {index + 1 + page * rowsPerPage}
                        </TableCell>
                        <TableCell component="th" scope="row">
                          {row.firstname}
                        </TableCell>
                        <TableCell align="center">
                          {row.lastname}
                        </TableCell>
                        <TableCell align="center">
                          {row.email}
                        </TableCell>
                        <TableCell align="center">
                          {row.username}
                        </TableCell>
                        <TableCell align="center">
                          {row.role}
                        </TableCell>
                        <TableCell align="center">
                          <Button
                            variant="contained" color="warning"
                            style={{ marginRight: "4px" }}
                            onClick={() => { Router.push(`users/${row.uuid}`) }}
                          >
                            แก้ไข
                          </Button>
                          <Button
                            variant="contained"
                            color="error"
                            onClick={() => ondelete(row.uuid || '')}
                            disabled={Number(session_role_id) !== 1}
                          >
                            ลบ
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {emptyRows > 0 && (
                      <TableRow style={{ height: 53 * emptyRows }}>
                        <TableCell colSpan={6} />
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </CardContent>
              <TablePagination
                rowsPerPageOptions={[10, 25, 100]}
                component="div"
                count={users.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              />
            </TableContainer>
          </CardContent>
        </Card>
      </Paper>
    </Paperbase>
  );
}

interface TablePaginationActionsProps {
  count: number;
  page: number;
  rowsPerPage: number;
  onPageChange: (
    event: React.MouseEvent<HTMLButtonElement>,
    newPage: number
  ) => void;
}

function TablePaginationActions(props: TablePaginationActionsProps) {
  const theme = useTheme();
  const { count, page, rowsPerPage, onPageChange } = props;

  const handleFirstPageButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    onPageChange(event, 0);
  };

  const handleBackButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    onPageChange(event, page - 1);
  };

  const handleNextButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    onPageChange(event, page + 1);
  };

  const handleLastPageButtonClick = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    onPageChange(event, Math.max(0, Math.ceil(count / rowsPerPage) - 1));
  };

  return (
    <Box sx={{ flexShrink: 0, ml: 2.5 }}>
      <IconButton
        onClick={handleFirstPageButtonClick}
        disabled={page === 0}
        aria-label="first page"
      >
        {theme.direction === "rtl" ? <LastPageIcon /> : <FirstPageIcon />}
      </IconButton>
      <IconButton
        onClick={handleBackButtonClick}
        disabled={page === 0}
        aria-label="previous page"
      >
        {theme.direction === "rtl" ? (
          <KeyboardArrowRight />
        ) : (
          <KeyboardArrowLeft />
        )}
      </IconButton>
      <IconButton
        onClick={handleNextButtonClick}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label="next page"
      >
        {theme.direction === "rtl" ? (
          <KeyboardArrowLeft />
        ) : (
          <KeyboardArrowRight />
        )}
      </IconButton>
      <IconButton
        onClick={handleLastPageButtonClick}
        disabled={page >= Math.ceil(count / rowsPerPage) - 1}
        aria-label="last page"
      >
        {theme.direction === "rtl" ? <FirstPageIcon /> : <LastPageIcon />}
      </IconButton>
    </Box>
  );
}

function createData(name: string, calories: number, fat: number) {
  return { name, calories, fat };
}
