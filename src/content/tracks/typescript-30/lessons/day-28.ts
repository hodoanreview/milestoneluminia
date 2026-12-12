import { Lesson } from '@/content/types';

export const day28: Lesson = {
  id: 'day-28',
  orderLabel: '28',
  title: "Mini-project: Lưu dữ liệu và validate",
  estimatedMinutes: 35,
  objectives: [
    "Hiểu JSON.stringify và JSON.parse.",
    "Lưu và khôi phục bằng localStorage.",
    "Validate dữ liệu đọc từ storage.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Lưu và đọc JSON",
      content: "localStorage lưu chuỗi. Dùng JSON.stringify để chuyển dữ liệu thành chuỗi và JSON.parse để đọc lại.",
      codeExample: "localStorage.setItem(\"tasks\", JSON.stringify(tasks));\nconst raw = localStorage.getItem(\"tasks\");\nconst parsed: unknown = raw ? JSON.parse(raw) : [];",
      explanation: "JSON.parse có thể throw nếu chuỗi sai định dạng.",
    },
    {
      id: 'sec-2',
      title: "Validate dữ liệu",
      content: "Dữ liệu trong storage có thể cũ hoặc bị chỉnh sửa. Kiểm tra array và từng phần tử trước khi sử dụng.",
      codeExample: "function isTask(value: unknown): value is Task {\n  return typeof value === \"object\" && value !== null && \"id\" in value && typeof value.id === \"string\";\n}",
      explanation: "Assertion as Task[] không xác thực dữ liệu runtime.",
    },
  ],
  exercise: {
    title: "Parse danh sách Task",
    instructions: "Viết parseTasks(raw: string | null): Task[]. Null, JSON sai hoặc dữ liệu không phải Task[] thì trả [].",
    starterCode: "interface Task { id:string; title:string; status:string; }\nfunction isTask(v: unknown): v is Task { return typeof v === \"object\" && v !== null && \"id\" in v && typeof v.id === \"string\" && \"title\" in v && typeof v.title === \"string\" && \"status\" in v && typeof v.status === \"string\"; }\nfunction parseTasks(raw: string | null): Task[] { return []; }",
    hints: [
      "Dùng try/catch quanh JSON.parse; kiểm tra Array.isArray rồi filter(isTask).",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Parse và validate danh sách Task",
        assertion: "if (parseTasks(null).length !== 0 || parseTasks(\"bad\").length !== 0 || parseTasks(\"[{\"id\":\"1\",\"title\":\"A\",\"status\":\"todo\"}]\").length !== 1) throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "localStorage lưu kiểu dữ liệu nào?",
      options: [
        "Object trực tiếp",
        "Chuỗi",
        "Number duy nhất",
        "Function",
      ],
      correctIndex: 1,
      explanation: "localStorage lưu key và value dạng chuỗi.",
    },
  ],
  summary: [
    "JSON.stringify/parse hỗ trợ chuyển đổi dữ liệu.",
    "Dữ liệu parse phải được validate trước khi tin dùng.",
  ],
};
