export const ORDER_STATUSES = [
  "Төлбөр төлсөн",
  "Хүргэлтэнд хүлээлгдэж байгаа",
  "Хүргэлтэнд гарсан",
  "Хүргэгдсэн",
] as const;

export const PROMO_CAMPAIGNS = [
  { value: "None", label: "Урамшуулалгүй" },
  { value: "1_Week", label: "1 долоо хоног" },
  { value: "1_Month", label: "1 сар" },
  { value: "New_Year", label: "Шинэ жил" },
  { value: "Tsagaan_Sar", label: "Цагаан сар" },
  { value: "Naadam", label: "Наадам" },
  { value: "Womens_Day", label: "Эмэгтэйчүүдийн баяр" },
  { value: "Childrens_Day", label: "Хүүхдийн баяр" },
] as const;