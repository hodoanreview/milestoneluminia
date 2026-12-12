import { Lesson } from '@/content/types';

export const day09: Lesson = {
  id: 'day-09',
  orderLabel: '09',
  title: "Type Annotation & Inference (any / unknown)",
  estimatedMinutes: 25,
  objectives: [
    "Phân biệt Type Annotation và Type Inference.",
    "Hiểu sự khác biệt giữa any và unknown.",
    "Biết narrowing trước khi sử dụng unknown.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Type Inference (Tự suy luận kiểu)",
      content: "TypeScript tự suy luận kiểu dựa trên giá trị khởi tạo. Không cần viết kiểu ở mọi nơi nếu giá trị ban đầu đã rõ.",
      codeExample: "let count = 10; // number\nlet title = \"Day 09\"; // string\nlet userId: number;\nuserId = 42;",
      explanation: "Inference giúp code gọn mà vẫn an toàn kiểu.",
    },
    {
      id: 'sec-2',
      title: "Tại sao nên tránh any và ưu tiên unknown?",
      content: "any tắt kiểm tra kiểu. unknown nhận mọi giá trị nhưng bắt buộc kiểm tra kiểu trước khi thao tác.",
      codeExample: "function parseInput(val: unknown): string {\n  if (typeof val === \"string\") return val.toUpperCase();\n  return \"\";\n}",
      explanation: "unknown buộc xử lý trường hợp ngoại lệ ngay lúc viết code.",
    },
  ],
  exercise: {
    title: "Xử lý dữ liệu unknown an toàn",
    instructions: "Viết formatPrice(input: unknown): string. number trả về `<input> VND`; string trả về trim(); trường hợp khác trả `0 VND`.",
    starterCode: "function formatPrice(input: unknown): string {\n  return \"0 VND\";\n}",
    hints: [
      "Kiểm tra typeof input === \"number\" và typeof input === \"string\".",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Xử lý đúng number, string và kiểu khác",
        assertion: "if (formatPrice(50000) !== \"50000 VND\" || formatPrice(\"  100k  \") !== \"100k\" || formatPrice(null) !== \"0 VND\") throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Điểm khác biệt chính giữa any và unknown là gì?",
      options: [
        "Không khác nhau",
        "unknown bắt buộc kiểm tra kiểu trước khi dùng",
        "any chỉ dùng cho object",
        "unknown không nhận số",
      ],
      correctIndex: 1,
      explanation: "unknown an toàn hơn any vì phải narrow trước khi thao tác.",
    },
  ],
  summary: [
    "Tận dụng Type Inference khi giá trị khởi tạo rõ ràng.",
    "Ưu tiên unknown thay cho any khi nhận dữ liệu chưa rõ kiểu.",
  ],
};
