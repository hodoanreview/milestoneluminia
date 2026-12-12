import { Lesson } from '@/content/types';

export const day01: Lesson = {
  id: 'day-01',
  orderLabel: '01',
  title: "Môi trường & console.log",
  estimatedMinutes: 15,
  objectives: [
    "Hiểu cách JavaScript thực thi mã nguồn và vai trò của console.log.",
    "Phân biệt log, warn và error.",
    "Biết kiểm tra giá trị khi debug.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "console.log dùng để làm gì?",
      content: "console.log() in dữ liệu ra Console để bạn quan sát giá trị khi chương trình chạy. Đây là cách đơn giản để kiểm chứng logic.",
      codeExample: "const language = \"TypeScript\";\nconst day = 1;\nconsole.log(\"Bắt đầu học:\", language, \"Ngày\", day);",
      explanation: "Có thể truyền nhiều tham số; chúng được hiển thị trong Console.",
    },
    {
      id: 'sec-2',
      title: "Phân biệt log, warn và error",
      content: "console.warn() dùng cho cảnh báo; console.error() dùng cho lỗi. Phân loại log giúp tìm vấn đề nhanh hơn.",
      codeExample: "console.log(\"Đang tải...\");\nconsole.warn(\"Dữ liệu sắp hết hạn\");\nconsole.error(\"Không thể kết nối API\");",
      explanation: "Dùng đúng mức log thay vì ghi mọi thứ bằng console.log.",
    },
  ],
  exercise: {
    title: "In thông tin chào mừng",
    instructions: "Viết hàm greet(name: string): string trả về `Xin chào, <name>!`.",
    starterCode: "function greet(name: string): string {\n  // Viết code tại đây\n  return \"\";\n}\nconsole.log(greet(\"TypeScript\"));",
    hints: [
      "Dùng template literal: `Xin chào, ${name}!`.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "greet(\"TypeScript\") trả về lời chào chính xác",
        assertion: "if (greet(\"TypeScript\") !== \"Xin chào, TypeScript!\") throw new Error(\"Sai kết quả\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Phương thức nào dùng để in thông báo lỗi rõ ràng nhất?",
      options: [
        "console.log()",
        "console.warn()",
        "console.error()",
        "console.info()",
      ],
      correctIndex: 2,
      explanation: "console.error() đánh dấu thông điệp là lỗi.",
    },
  ],
  summary: [
    "console.log() giúp quan sát dữ liệu khi chạy code.",
    "Dùng warn và error đúng ngữ cảnh.",
  ],
};
