import { Lesson } from '@/content/types';

export const day20: Lesson = {
  id: 'day-20',
  orderLabel: '20',
  title: "Module: import và export",
  estimatedMinutes: 25,
  objectives: [
    "Chia code thành nhiều file.",
    "Sử dụng named export và default export.",
    "Hiểu lợi ích tổ chức thư mục.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Named export và import",
      content: "Module giúp chia chương trình thành file nhỏ. Named export cho phép xuất nhiều thành phần; import dùng đúng tên đã export.",
      codeExample: "// math.ts\nexport function add(a: number, b: number): number { return a + b; }\n// main.ts\nimport { add } from \"./math\";",
      explanation: "Đường dẫn import thường tương đối từ file hiện tại.",
    },
    {
      id: 'sec-2',
      title: "Default export",
      content: "Một module có thể có một default export. Khi import default, người dùng có thể đặt tên tùy ý.",
      codeExample: "// greeting.ts\nexport default function greet(name: string) { return `Hello ${name}`; }\n// app.ts\nimport greet from \"./greeting\";",
      explanation: "Chọn quy ước nhất quán để dễ tìm và bảo trì code.",
    },
  ],
  exercise: {
    title: "Viết hàm capitalize",
    instructions: "Viết named export capitalize(value: string): string viết hoa ký tự đầu; chuỗi rỗng trả về chuỗi rỗng.",
    starterCode: "export function capitalize(value: string): string {\n  if (value.length === 0) return \"\";\n  return value[0].toUpperCase() + value.slice(1);\n}",
    hints: [
      "Kiểm tra chuỗi rỗng trước khi truy cập value[0].",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "capitalize xử lý đúng chuỗi thường và chuỗi rỗng",
        assertion: "if (capitalize(\"typescript\") !== \"Typescript\" || capitalize(\"\") !== \"\") throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Cú pháp import named export add?",
      options: [
        "import add from \"./math\"",
        "import { add } from \"./math\"",
        "require add",
        "include add",
      ],
      correctIndex: 1,
      explanation: "Named export được import bằng dấu ngoặc nhọn.",
    },
  ],
  summary: [
    "Module giúp tách trách nhiệm và tái sử dụng code.",
    "Phân biệt named export/import và default export/import.",
  ],
};
