import { Lesson } from '@/content/types';

export const day18: Lesson = {
  id: 'day-18',
  orderLabel: '18',
  title: "Type Assertion và Type Guard",
  estimatedMinutes: 30,
  objectives: [
    "Hiểu type assertion và rủi ro.",
    "Dùng typeof, in và instanceof để narrowing.",
    "Viết type guard đơn giản.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Type assertion",
      content: "Type assertion dùng as để nói với TypeScript rằng bạn biết kiểu. Nó không chuyển đổi dữ liệu ở runtime.",
      codeExample: "const input = document.querySelector(\"#email\") as HTMLInputElement;\ninput.value = \"hello@example.com\";",
      explanation: "Chỉ assertion khi có căn cứ chắc chắn; ép sai có thể gây lỗi runtime.",
    },
    {
      id: 'sec-2',
      title: "Type guard",
      content: "Type guard là phép kiểm tra giúp TypeScript thu hẹp kiểu. Dùng typeof cho primitive, in cho property, instanceof cho class.",
      codeExample: "function getLength(value: string | string[]): number {\n  if (typeof value === \"string\") return value.length;\n  return value.length;\n}",
      explanation: "Narrowing giúp compiler biết kiểu cụ thể trong từng nhánh.",
    },
  ],
  exercise: {
    title: "Kiểm tra dữ liệu đầu vào",
    instructions: "Viết isString(value: unknown): value is string và toUpper(value) chỉ gọi toUpperCase khi là string.",
    starterCode: "function isString(value: unknown): value is string { return typeof value === \"string\"; }\nfunction toUpper(value: unknown): string {\n  if (isString(value)) return value.toUpperCase();\n  return \"\";\n}",
    hints: [
      "Type predicate có dạng value is string.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Type guard phân biệt string và kiểu khác",
        assertion: "if (!isString(\"abc\") || isString(123) || toUpper(\"abc\") !== \"ABC\" || toUpper(123) !== \"\") throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Type assertion có chuyển đổi dữ liệu ở runtime không?",
      options: [
        "Có",
        "Không",
        "Chỉ number",
        "Chỉ object",
      ],
      correctIndex: 1,
      explanation: "Assertion chỉ tác động đến cách TypeScript hiểu kiểu.",
    },
  ],
  summary: [
    "Assertion không thay thế kiểm tra dữ liệu thật.",
    "Type guard giúp narrowing an toàn.",
  ],
};
