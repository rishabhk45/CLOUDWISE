import type { WorkloadInput } from "@/types/cloudwise";

export interface WorkloadTemplate {
  id: "college-erp" | "food-delivery";
  label: string;
  description: string;
  workload: WorkloadInput;
}

export const WORKLOAD_TEMPLATES: readonly WorkloadTemplate[] = [
  {
    id: "college-erp",
    label: "College ERP",
    description:
      "Campus portal peaking during morning classes and exam/attendance windows, with sensitive student data on campus.",
    workload: {
      name: "College ERP",
      users: 400,
      hourlyRps: [
        15, 10, 8, 8, 10, 20, 45, 95, 180, 240, 260, 210,
        150, 190, 220, 200, 160, 120, 85, 65, 50, 40, 30, 20,
      ],
      storageGb: 500,
      dataOutGb: 300,
      osControlNeeded: false,
      dataOnCampus: true,
    },
  },
  {
    id: "food-delivery",
    label: "Food Delivery",
    description:
      "Consumer ordering app with sharp lunch (12–2 PM) and dinner (7–10 PM) bursts on public cloud.",
    workload: {
      name: "Food Delivery",
      users: 1200,
      hourlyRps: [
        40, 25, 15, 12, 10, 15, 35, 65, 90, 110, 160, 280,
        420, 390, 210, 120, 110, 190, 360, 520, 480, 310, 160, 75,
      ],
      storageGb: 800,
      dataOutGb: 1200,
      osControlNeeded: false,
      dataOnCampus: false,
    },
  },
] as const;
