import React from "react";
import { useState } from "react";
import { useEffect } from "react";
import Paperbase from "@/component/layout";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Breadcrumbs from "@mui/material/Breadcrumbs";
import Link from "@mui/material/Link";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Button from "@mui/material/Button";
import MuiInput from "@mui/material/Input";
import { styled, alpha } from "@mui/material/styles";
import Swal from "sweetalert2";
import { useSession } from "next-auth/react";
import Router from "next/router";
import AddIcon from "@mui/icons-material/Add";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import SearchIcon from "@mui/icons-material/Search";
import InputBase from "@mui/material/InputBase";
import { InputLabel, MenuItem, FormControl } from "@mui/material";
import Select, { SelectChangeEvent } from "@mui/material/Select";
import Paper from "@mui/material/Paper";
import { TextField } from "@mui/material";
import { ListSubheader, TextField as MuiTextField, InputAdornment } from "@mui/material";

interface Project {
  id?: string | undefined;
  project_id?: string | undefined;
  project_name?: string | undefined;
  address?: string | undefined;
  contract?: string | undefined;
  gateway_id?: string | undefined;
  phase?: string | undefined;
  company_name?: string | undefined;
  update_by?: string | undefined;
  is_active?: string | undefined;
}

const Search = styled("div")(({ theme }) => ({
  position: "relative",
  borderRadius: theme.shape.borderRadius,
  backgroundColor: alpha(theme.palette.common.black, 0.15),
  "&:hover": {
    backgroundColor: alpha(theme.palette.common.black, 0.25),
  },
  marginRight: theme.spacing(15),
  marginLeft: 0,
  width: "100%",
  [theme.breakpoints.up("sm")]: {
    marginLeft: theme.spacing(0),
    width: "auto",
  },
}));

const SearchIconWrapper = styled("div")(({ theme }) => ({
  padding: theme.spacing(0, 2),
  height: "100%",
  position: "absolute",
  pointerEvents: "none",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
}));

const StyledInputBase = styled(InputBase)(({ theme }) => ({
  color: "inherit",
  "& .MuiInputBase-input": {
    padding: theme.spacing(1, 1, 1, 0),
    // vertical padding + font size from searchIcon
    paddingLeft: `calc(1em + ${theme.spacing(4)})`,
    transition: theme.transitions.create("width"),
    width: "100%",
    [theme.breakpoints.up("md")]: {
      width: "37ch",
    },
  },
}));

const titlepage = { indexpage: "หน้าแรก", pagename: "โครงการ" };
const Input = styled(MuiInput)`
  width: 42px;
`;

interface Data {
  name: string;
  code: string;
  population: number;
  size: number;
  density: number;
}

function createData(name: string, code: string, population: number, size: number): Data {
  const density = population / size;
  return { name, code, population, size, density };
}

const rows = [createData("India", "IN", 1324171354, 3287263)];

export default function Index() {
  const session = useSession();
  const session_role_id = session?.data?.user?.role_id;
  const session_username = session.data?.user?.username;
  const [value, setValue] = useState<number | string | Array<number | string>>(0);
  const [project, setProject] = useState<Project[]>([]);
  const [deleteId, setDeleteId] = useState<String | null>("");
  const [open, setOpen] = React.useState(false);
  const [page, setPage] = React.useState(0);
  const [rowsPerPage, setRowsPerPage] = React.useState(10);
  const [projectNum, setProjectNum] = useState<Project[]>([]);
  const [checkboxes, setCheckboxes] = useState<boolean[]>([false, false, false]);
  // Add this with your other useState declarations
  const [contractSearchTerm, setContractSearchTerm] = useState<string>("");

  const fetchdetail = async () => {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/project`);
    const json = await res.json();
    setProject(json);

    // const res_project = await fetch(
    //   `${process.env.NEXT_PUBLIC_API_KEY}/project`
    // );
    // const json_project = await res_project.json();
    setProjectNum(json);
  };

  useEffect(() => {
    if (session.status === "unauthenticated") {
      Router.replace("/login");
    }
    fetchdetail();
  }, [session.status]);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(+event.target.value);
    setPage(0);
  };

  const handlecheckboxchange = (index: number) => {
    const updatecheckbox = [...checkboxes];
    updatecheckbox[index] = !updatecheckbox[index];
    setCheckboxes(updatecheckbox);
  };

  const handleClickOpen = (id: string) => {
    setOpen(true);
    setDeleteId(id);
  };

  const handleClose = () => {
    setOpen(false);
  };
  const ondelete = async (data: any) => {
    setOpen(false);
    Swal.fire({
      title: "ลบข้อมูล",
      text: "คุณต้องการที่จะลบข้อมูลหรือไม่",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "ตกลง",
      cancelButtonText: "ยกเลิก",
      reverseButtons: false,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
    }).then(async (res) => {
      if (res.isConfirmed) {
        try {
          // const response = await fetch(
          //   `${process.env.NEXT_PUBLIC_API_KEY}/project/${id}`,
          //   {
          //     method: "DELETE",
          //     headers: {
          //       "Access-Control-Allow-Origin": "*",
          //       "Content-Type": "application/json",
          //     },
          //   }
          // );
          data.is_active = 0;
          data.update_by = session_username;
          const response = await fetch(`${process.env.NEXT_PUBLIC_API_KEY}/project`, {
            method: "PUT",
            body: JSON.stringify(data),
            headers: {
              "Access-Control-Allow-Origin": "*",
              "Content-Type": "application/json",
            },
          });
          if (response.ok) {
            Swal.fire({
              title: "ลบข้อมูลสำเร็จ !",
              text: "",
              icon: "success",
            });
            fetchdetail();
            // window.location.href = "/users";
          } else {
            Swal.fire({
              title: "เกิดข้อผิดพลาด !",
              text: "ไม่สามารถดำเนินการได้ !",
              icon: "error",
            });
          }
        } catch (error) {
          Swal.fire({
            title: "เกิดข้อผิดพลาด !",
            text: "ไม่สามารถดำเนินการได้ !",
            icon: "error",
          });
        }
      }
    });
  };

  const [searchTerm, setSearchTerm] = useState("");
  // กรองข้อมูลตามเงื่อนไขการค้นหา
  const [phaseSelect, setPhaseSelect] = useState<string>("");
  const [companySelect, setCompanySelect] = useState<string>("");
  const [contractsSelect, setContractsSelect] = useState<string>("");

  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(event.target.value);
  };

  const isPhaseDisabled = Boolean(companySelect); // ปิด Phase เมื่อเลือก บริษัท
  const isCompanyDisabled = Boolean(contractsSelect); // ปิด บริษัท เมื่อเลือก เลขที่สัญญา
  const isContractsDisabled = false;

  const filteredProjectsByCompany = companySelect ? projectNum.filter((row) => row.company_name === companySelect) : projectNum;

  const filteredProjectsByPhase = phaseSelect ? projectNum.filter((row) => row.phase === phaseSelect) : projectNum;

  const filteredProjectsByPhaseAndCompany = companySelect
    ? filteredProjectsByPhase.filter((row) => row.company_name === companySelect)
    : filteredProjectsByPhase;

  const uniqueGatewayIds = Array.from(new Set(filteredProjectsByCompany.map((row) => row.phase))).sort((a: any, b: any) => a - b);
  const handleChangePhase = (event: SelectChangeEvent<string>): void => {
    const selectedPhase = event.target.value;
    setPhaseSelect(selectedPhase);
    setCompanySelect(""); // รีเซ็ต company เมื่อเปลี่ยน phase
    setContractsSelect(""); // รีเซ็ต contract เมื่อเปลี่ยน phase
  };

  const uniqueCompanyIds = Array.from(new Set(filteredProjectsByPhase.map((row) => row.company_name))).sort();

  const handleChangeCompany = (event: SelectChangeEvent<string>): void => {
    const selectedCompany = event.target.value;
    setCompanySelect(selectedCompany);
    setContractsSelect(""); // รีเซ็ต contract เมื่อเปลี่ยนบริษัท
  };

  const uniqueContracts = Array.from(new Set(filteredProjectsByPhaseAndCompany.map((row) => row.contract))).sort();
  const handleChangeContracts = (event: SelectChangeEvent<string>): void => {
    setContractsSelect(event.target.value);
  };

  // กรองข้อมูลโดยรวมทุกเงื่อนไข
  let filteredData = project.filter((item: Project) => {
    return (
      (!companySelect || item.company_name === companySelect) &&
      (!phaseSelect || item.phase === phaseSelect) &&
      (!contractsSelect || item.contract === contractsSelect)
    );
  });

  // ค้นหาตาม searchTerm (ถ้ามี)
  filteredData = filteredData.filter(
    (item: Project) =>
      (item.project_id && item.project_id.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.project_name && item.project_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.contract && item.contract.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.company_name && item.company_name.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // ลบค่าซ้ำโดยใช้ project_id
  filteredData = Array.from(new Set(filteredData.map((p) => p.project_id))).map((id) => filteredData.find((p) => p.project_id === id)!);

  return (
    <Paperbase>
      <Breadcrumbs aria-label="breadcrumb">
        <Link underline="hover" color="inherit" href="/">
          {titlepage.indexpage}
        </Link>
        <Typography color="text.primary">{titlepage.pagename}</Typography>
      </Breadcrumbs>
      <Paper sx={{ width: "100%" }}>
        <Card>
          <CardContent>
            <TableContainer>
              <Grid container sx={{ marginTop: ".5rem" }}>
                <Grid item xl={6} sx={{ textAlign: "left" }}>
                  <FormControl sx={{ minWidth: 120, m: 1 }} size="small">
                    <TextField placeholder="Search…" inputProps={{ "aria-label": "search" }} onChange={handleSearchChange} size="small" />
                  </FormControl>

                  <FormControl sx={{ minWidth: 120, m: 1 }} size="small">
                    <InputLabel
                      id="demo-simple-select-autowidth-label"
                      sx={{
                        fontSize: { xs: "0.5rem", sm: "1rem" },
                        marginBottom: { xs: "4px", sm: "8px" },
                      }}
                    >
                      เลือก phase
                    </InputLabel>
                    <Select
                      labelId="demo-simple-select-standard-label"
                      id="demo-simple-select-standard"
                      value={phaseSelect}
                      onChange={handleChangePhase}
                      disabled={isPhaseDisabled}
                      label="เลือกเฟส"
                      style={{ width: "105%" }}
                    >
                      <MenuItem value="">
                        <em>ทั้งหมด</em>
                      </MenuItem>
                      {uniqueGatewayIds.map((phase) => (
                        <MenuItem key={phase} value={phase}>
                          {phase}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl sx={{ minWidth: 120, m: 1 }} size="small">
                    <InputLabel
                      id="demo-simple-select-autowidth-label"
                      sx={{
                        fontSize: { xs: "0.5rem", sm: "1rem" },
                        marginBottom: { xs: "4px", sm: "8px" },
                      }}
                    >
                      เลือก บริษัท
                    </InputLabel>
                    <Select
                      labelId="demo-simple-select-standard-label"
                      id="demo-simple-select-standard"
                      value={companySelect}
                      onChange={handleChangeCompany}
                      disabled={isCompanyDisabled}
                      label="เลือกบริษัท"
                      style={{ width: "105%" }}
                    >
                      <MenuItem value="">
                        <em>ทั้งหมด</em>
                      </MenuItem>
                      {uniqueCompanyIds.map((company_name) => (
                        <MenuItem key={company_name} value={company_name}>
                          {company_name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>

                  <FormControl sx={{ minWidth: 120, m: 1 }} size="small">
                    <InputLabel
                      id="demo-simple-select-autowidth-label"
                      sx={{
                        fontSize: { xs: "0.5rem", sm: "1rem" },
                        marginBottom: { xs: "4px", sm: "8px" },
                      }}
                    >
                      เลขที่สัญญา
                    </InputLabel>
                    <Select
                      labelId="demo-simple-select-standard-label"
                      id="demo-simple-select-standard"
                      value={contractsSelect}
                      onChange={handleChangeContracts}
                      disabled={isContractsDisabled}
                      label="เลือกเลขที่สัญญา"
                      style={{ width: "105%" }}
                      renderValue={(selected) => selected}
                    >
                      <ListSubheader>
                        <TextField
                          size="small"
                          placeholder="ค้นหาเลขที่สัญญา"
                          fullWidth
                          InputProps={{
                            startAdornment: (
                              <InputAdornment position="start">
                                <SearchIcon />
                              </InputAdornment>
                            ),
                          }}
                          onChange={(e) => setContractSearchTerm(e.target.value)}
                          onKeyDown={(e) => e.stopPropagation()}
                        />
                      </ListSubheader>
                      <MenuItem value="">
                        <em>ทั้งหมด</em>
                      </MenuItem>
                      {uniqueContracts
                        .filter((contract) => (contract ?? "").toLowerCase().includes(contractSearchTerm.toLowerCase()))
                        .map((contract) => (
                          <MenuItem key={contract} value={contract}>
                            {contract}
                          </MenuItem>
                        ))}
                    </Select>
                  </FormControl>

                  <FormControl sx={{ minWidth: 120, m: 1, marginLeft: "1rem" }} size="small">
                    จำนวน {filteredData.length} โครงการ
                  </FormControl>
                </Grid>

                <Grid item xl={6} sx={{ textAlign: "right" }}>
                  <Button
                    sx={{ minWidth: "", marginBottom: 2 }}
                    size="small"
                    variant="contained"
                    onClick={() => {
                      Router.push("project/create");
                    }}
                  >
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
                      <TableCell align="center">หมายเลขโครงการ</TableCell>
                      <TableCell align="center">ชื่อโครงการ</TableCell>
                      <TableCell align="center">เลขที่สัญญา</TableCell>
                      <TableCell align="center">สถานที่</TableCell>
                      {/* <TableCell align="center">ประเภท Gateway</TableCell> */}
                      <TableCell align="center">บริษัท</TableCell>
                      <TableCell align="center">Phase</TableCell>
                      <TableCell align="center">จัดการ</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredData
                      ? filteredData.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((row, index) => {
                          return (
                            <TableRow hover role="checkbox" tabIndex={-1} key={index}>
                              <TableCell align="center">{index + 1 + page * rowsPerPage}</TableCell>
                              <TableCell align="center">{row.project_id}</TableCell>
                              <TableCell align="center">{row.project_name}</TableCell>
                              <TableCell align="center">{row.contract}</TableCell>
                              <TableCell align="center">{row.address}</TableCell>
                              {/* <TableCell align="center">
                                {row.gateway_id}
                              </TableCell> */}
                              <TableCell align="center">{row.company_name}</TableCell>
                              <TableCell align="center">{row.phase}</TableCell>
                              <TableCell align="center">
                                <Button
                                  style={{
                                    margin: "2px",
                                  }}
                                  onClick={() => {
                                    Router.push(`project/${row.id}`);
                                  }}
                                  variant="contained"
                                  color="warning"
                                >
                                  แก้ไข
                                </Button>
                                <Button
                                  variant="contained"
                                  color="error"
                                  onClick={(e) => ondelete(row || "")}
                                  disabled={Number(session_role_id) !== 1}
                                >
                                  ลบ
                                </Button>
                              </TableCell>
                            </TableRow>
                          );
                        })
                      : ""}
                  </TableBody>
                </Table>
              </CardContent>
              <TablePagination
                rowsPerPageOptions={[10, 25, 100]}
                component="div"
                count={filteredData.length}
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
