export type Account = {
  id: number;
  nama_akun: string;
  password: string;
  is_create: boolean;
  is_otw: boolean;
  is_ready: boolean;
  is_masukin: boolean;
  tipe: string;
  fruit: string;
};

export const STATUS_FIELDS = [
  { key: "is_create", label: "Create" },
  { key: "is_otw", label: "Otw" },
  { key: "is_ready", label: "Ready" },
  { key: "is_masukin", label: "Sudah Masukin" },
] as const;
