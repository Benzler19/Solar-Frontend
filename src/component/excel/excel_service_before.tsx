import * as React from "react";
import * as XLSX from "xlsx";
import "xlsx-color";

type Props = {
  lampDataBefore: any;
};

export default function ExcelServiceBefore({ lampDataBefore }: Props) {
  const ExportToExcel = () => {
    const phases = Array.from(new Set(lampDataBefore.map((item: any) => item.phase)))
      .filter((phase) => phase !== undefined && phase !== "")
      .sort((a, b) => {
        if (typeof a === "number" && typeof b === "number") {
          return a - b;
        }
        if (typeof a === "string" && typeof b === "string") {
          return a.localeCompare(b);
        }
        return typeof a === "number" ? -1 : 1;
      });

    const wb = XLSX.utils.book_new();

    const allDataToExport = lampDataBefore.map((row: any, index: number) => ({
      ลำดับ: index + 1,
      โครงการ: row.project_name,
      หมายเลขโครงการ: row.project_id,
      หมายเลขเสา: row.device_id,
      ละติจูด: row.lat,
      ลองจิจูด: row.lng,
      สถานะการเชื่อมต่อ:
        (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 > 168 || row.datetime === null ? "ออฟไลน์" : "ออนไลน์",
      "สถานะ เปิด/ปิด": row.LampStatus,
      เวลาขาดการเชื่อมต่อ: row.datetime,
    }));

    const allDataSheet = XLSX.utils.json_to_sheet(allDataToExport);
    allDataSheet["!cols"] = [
      { wch: 8 }, // "ลำดับ"
      { wch: 40 }, // "โครงการ"
      { wch: 18 }, // "หมายเลขโครงการ"
      { wch: 20 }, // "หมายเลขเสา"
      { wch: 12 }, // "ละติจูด"
      { wch: 12 }, // "ลองจิจูด"
      { wch: 20 }, // "สถานะการเชื่อมต่อ"
      { wch: 15 }, // "สถานะ เปิด/ปิด"
      { wch: 22 }, // "เวลาขาดการเชื่อมต่อ"
    ];
    XLSX.utils.book_append_sheet(wb, allDataSheet, "ทั้งหมด");

    // Add sheets for each phase
    phases.forEach((phase) => {
      const phaseData = lampDataBefore.filter((item: any) => item.phase === phase);
      const dataToExport = phaseData.map((row: any, index: number) => ({
        ลำดับ: index + 1,
        โครงการ: row.project_name,
        หมายเลขโครงการ: row.project_id,
        หมายเลขเสา: row.device_id,
        ละติจูด: row.lat,
        ลองจิจูด: row.lng,
        สถานะการเชื่อมต่อ:
          (new Date().getTime() - new Date(row.datetime ?? "").getTime()) / 3600000 > 168 || row.datetime === null ? "ออฟไลน์" : "ออนไลน์",
        "สถานะ เปิด/ปิด": row.LampStatus,
        เวลาขาดการเชื่อมต่อ: row.datetime,
      }));

      const ws = XLSX.utils.json_to_sheet(dataToExport);
      ws["!cols"] = [
        { wch: 8 }, // "ลำดับ"
        { wch: 40 }, // "โครงการ"
        { wch: 18 }, // "หมายเลขโครงการ"
        { wch: 20 }, // "หมายเลขเสา"
        { wch: 12 }, // "ละติจูด"
        { wch: 12 }, // "ลองจิจูด"
        { wch: 20 }, // "สถานะการเชื่อมต่อ"
        { wch: 15 }, // "สถานะ เปิด/ปิด"
        { wch: 25 }, // "เวลาขาดการเชื่อมต่อ"
      ];
      XLSX.utils.book_append_sheet(wb, ws, `Phase ${phase}`);
    });

    // Write the workbook to a file
    XLSX.writeFile(wb, "โคมไฟขาดการเชื่อมต่อ.xlsx");
  };

  return ExportToExcel();
}
