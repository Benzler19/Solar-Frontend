import { useState, useEffect } from "react";
import Swal from "sweetalert2";

interface Msg {
  message: string;
  status: string;
}
interface Lamp {
  lampid: string | null | undefined;
  phase: string | null | undefined;
  projectnumber: string | undefined;
}

const usePostAPI = (url: string) => {
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<Msg | null>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    lampnumber: "",
  });

  const [tmpdata, setTmpdata] = useState<Lamp | null>({
    lampid: "",
    phase: "",
    projectnumber: "",
  });
  const [lamp, setLamp] = useState<Lamp[]>([]);

  const postData = async (requestData: any) => {
    setData(null);
    setError(null);
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestData),
      });

      if (!res.ok) {
        const errorMessage = await res.text();
        throw new Error(errorMessage);
      }
      const responseData = await res.json();
      setData(responseData);
    } catch (error: any) {
      setError(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = lamp.filter(
      (lamp) =>
        lamp.lampid == formData.lampnumber &&
        lamp.projectnumber == tmpdata?.projectnumber
    );
    // console.log(res);
    if (res.length > 0) {
      Swal.fire({
        title: "ผิดพลาด",
        text: "ข้อมูลเสาไฟซ้ำ",
        icon: "error",
      });
      return;
    }
    if (
      parseInt(formData.lampnumber) > 8 ||
      parseInt(formData.lampnumber) < 1
    ) {
      Swal.fire({
        title: "ผิดพลาด",
        text: "ID เสาไฟไม่มีอยู่จริง",
        icon: "error",
      });
      return;
    }
    Swal.fire({
      title: "กำลังแฟลช",
      html: "กรุณารอสักครู่",
      timerProgressBar: true,
      didOpen: () => {
        // Swal.showLoading();
      },
    });

    try {
      setLoading(true);
      await postData(formData);
    } catch (error) {
      setError("เกิดข้อผิดพลาด");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (data) {
      if (data.status != "error") {
        setLamp((prevLamp: Lamp | any) => [...prevLamp, tmpdata]);
        // setTmpdata({
        //   lampid: "",
        //   phase: "",
        //   projectnumber: "",
        // });
      }

      Swal.fire({
        icon: data.status === "error" ? "error" : "success",
        title: data.status === "error" ? "ERROR!" : "Success!",
        timer: data.status === "error" ? 100000 : 1500,
        text:
          data.status === "error"
            ? "ผิดพลาด " + data.message
            : "แฟลชข้อมูลสำเร็จ ",
      });
    }
  }, [data]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prevFormData) => ({ ...prevFormData, [name]: value }));
    setTmpdata((tmpdata: Lamp | any) => ({ ...tmpdata, lampid: value }));
  };

  const handleSet = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTmpdata((tmpdata: Lamp | any) => ({ ...tmpdata, [name]: value }));
  };

  const removeTable = (
    id: string | undefined,
    lampnumber: string | null | undefined
  ) => {
    setLamp((prevLamp) =>
      prevLamp.filter(
        (lamp) => lamp.lampid !== lampnumber || lamp.projectnumber !== id
      )
    );
  };

  return {
    formData,
    loading,
    error,
    data,
    lamp,
    tmpdata,
    setLamp,
    postData,
    handleChange,
    handleSubmit,
    handleSet,
    removeTable,
  };
};

export default usePostAPI;
