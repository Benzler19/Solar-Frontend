export interface Users {
  uuid: string;
  name: string;
  email: string;
  username: string;
  role: string;
  token?: any;
  createdAt: Date;
  updatedAt: Date;
}

export interface MqttRootData {
  HeaderData: HeaderData
  Divice2: Divice
}

export interface HeaderData {
  Header: string
  NODE_ID: string
  Date_Time: string
  CodeVer: number
  NUM_DEVICE: string
  NODE_LOC: string
}

export interface Divice {
  Dev_ID: number
  Dev_SN: number
  Dev_Model: string
  Batt_Type: string
  SystemVoltage: number
  SystemCurrent: number
  BatterySOC: number
  BatteryTemp: number
  BatteryVolt: string
  BattChargeCurr: string
  PVVoltage: string
  PVCurrent: string
  PVPower: number
  LampVoltage: string
  LampCurrent: string
  LampPower: number
  LampStatus: string
  LampBrightness: number
  ChargeMode: number
  LightControlDelay: number
  LightControlVoltage: number
  Intelligent: string
  Alarm: string
  Minimum_battery_voltage_of_the_day: number
  Maximum_battery_voltage_of_the_day: number
  Maximum_charg_current_of_the_day: number
  Maximum_discharg_current_of_the_day: number
  Charging_AH_of_the_day: number
  Disharging_AH_of_the_day: number
  Generated_energy_of_day: number
  Used_energy_of_day: number
  Run_days: number
  CumulativeGeneration: number
  ElectricityConsumption: number
}