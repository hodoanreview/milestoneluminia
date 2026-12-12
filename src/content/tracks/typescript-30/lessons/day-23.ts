import { Lesson } from '@/content/types';

export const day23: Lesson = {
  id: 'day-23',
  orderLabel: '23',
  title: "Xử lý lỗi và dữ liệu không tin cậy",
  estimatedMinutes: 30,
  objectives: [
    "Dùng try/catch xử lý lỗi runtime.",
    "Phân biệt lỗi biên dịch và lỗi chạy.",
    "Validate dữ liệu JSON/unknown.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "try / catch",
      content: "try/catch xử lý lỗi phát sinh lúc chạy. Không nên nuốt lỗi im lặng; hãy ghi log hoặc trả kết quả lỗi phù hợp.",
      codeExample: "try { JSON.parse(\"{bad json}\"); } catch (error) { console.error(\"Không thể đọc JSON\", error); }",
      explanation: "Trong TypeScript, error trong catch nên được xử lý như unknown.",
    },
    {
      id: 'sec-2',
      title: "Validate JSON",
      content: "JSON.parse không đảm bảo dữ liệu khớp interface. Xem dữ liệu ngoài là unknown và kiểm tra cấu trúc trước khi dùng.",
      codeExample: "function isUser(value: unknown): value is { name: string } {\n  return typeof value === \"object\" && value !== null && \"name\" in value && typeof value.name === \"string\";\n}",
      explanation: "Interface không tự xác thực dữ liệu runtime.",
    },
  ],
  exercise: {
    title: "Đọc thông báo lỗi an toàn",
    instructions: "Viết getErrorMessage(error: unknown): string. Nếu error là Error, trả message; nếu không, trả Unknown error.",
    starterCode: "function getErrorMessage(error: unknown): string {\n  return \"Unknown error\";\n}",
    hints: [
      "Dùng error instanceof Error trước khi đọc message.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Đọc message chỉ khi là Error",
        assertion: "if (getErrorMessage(new Error(\"Oops\")) !== \"Oops\" || getErrorMessage(\"bad\") !== \"Unknown error\") throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "JSON.parse có đảm bảo dữ liệu khớp interface không?",
      options: [
        "Có luôn",
        "Không",
        "Chỉ file ts",
        "Chỉ object",
      ],
      correctIndex: 1,
      explanation: "Interface bị xóa sau compile và không xác thực dữ liệu.",
    },
  ],
  summary: [
    "Dùng try/catch cho lỗi runtime.",
    "Dữ liệu ngoài hệ thống phải được validate.",
  ],
};
