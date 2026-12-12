export const blogAges = [
  { id: "infant", label: "0–12개월", description: "처음 만나는 감각과 움직임" },
  { id: "toddler", label: "1–3세", description: "혼자 해보고 싶은 일상" },
  { id: "preschool", label: "3–6세", description: "놀이로 이어지는 언어와 수" },
] as const

export const blogTopics = [
  { id: "start", label: "처음 시작" },
  { id: "home", label: "가정 환경" },
  { id: "materials", label: "교구·놀이" },
  { id: "daily", label: "일상·훈육" },
  { id: "language", label: "언어" },
  { id: "media", label: "디지털 생활" },
] as const

export type BlogAge = (typeof blogAges)[number]["id"]
export type BlogTopic = (typeof blogTopics)[number]["id"]
