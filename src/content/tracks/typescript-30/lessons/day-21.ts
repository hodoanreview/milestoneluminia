import { Lesson } from '@/content/types';

export const day21: Lesson = {
  id: 'day-21',
  orderLabel: '21',
  title: "tsconfig.json và strict mode",
  estimatedMinutes: 30,
  objectives: [
    "Hiểu vai trò tsconfig.json.",
    "Biết bật strict và kiểm tra kiểu quan trọng.",
    "Phân biệt lỗi biên dịch và runtime.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "tsconfig.json",
      content: "tsconfig.json xác định cách TypeScript kiểm tra và biên dịch. target, module và outDir ảnh hưởng đến đầu ra.",
      codeExample: "{\n  \"compilerOptions\": { \"target\": \"ES2020\", \"module\": \"ESNext\", \"strict\": true, \"outDir\": \"./dist\" },\n  \"include\": [\"src\"]\n}",
      explanation: "Cấu hình cần phù hợp với bundler và môi trường chạy.",
    },
    {
      id: 'sec-2',
      title: "Vì sao nên bật strict?",
      content: "strict bật nhóm kiểm tra nghiêm ngặt như strictNullChecks và noImplicitAny, giúp phát hiện lỗi sớm.",
      codeExample: "function greet(name: string): string { return `Hello ${name}`; }\nfunction logValue(value: unknown): void { console.log(value); }",
      explanation: "Không tắt strict chỉ để làm biến mất lỗi; hãy xử lý nguyên nhân kiểu.",
    },
  ],
  exercise: {
    title: "Hiển thị tên mặc định",
    instructions: "Viết getDisplayName(name: string | null | undefined): string. Trả tên nếu trim không rỗng, ngược lại Guest.",
    starterCode: "function getDisplayName(name: string | null | undefined): string {\n  return \"Guest\";\n}",
    hints: [
      "Kiểm tra typeof name là string trước; sau đó trim và kiểm tra length.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Xử lý null, undefined và chuỗi rỗng",
        assertion: "if (getDisplayName(\" An \") !== \"An\" || getDisplayName(\"   \") !== \"Guest\" || getDisplayName(null) !== \"Guest\") throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "strictNullChecks giúp phát hiện điều gì?",
      options: [
        "Lỗi CSS",
        "Khả năng dùng null/undefined như giá trị chắc chắn tồn tại",
        "Lỗi mạng",
        "Lỗi HTML",
      ],
      correctIndex: 1,
      explanation: "strictNullChecks buộc xử lý giá trị có thể null hoặc undefined.",
    },
  ],
  summary: [
    "tsconfig.json điều khiển kiểm tra và biên dịch.",
    "Bật strict giúp phát hiện nhiều lỗi sớm.",
  ],
};
