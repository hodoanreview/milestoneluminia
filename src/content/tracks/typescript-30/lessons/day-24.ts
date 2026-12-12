import { Lesson } from '@/content/types';

export const day24: Lesson = {
  id: 'day-24',
  orderLabel: '24',
  title: "DOM cơ bản và TypeScript",
  estimatedMinutes: 30,
  objectives: [
    "Hiểu TypeScript làm việc với DOM.",
    "Dùng generic querySelector và null check.",
    "Xử lý sự kiện cơ bản.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Chọn phần tử DOM",
      content: "querySelector có thể trả về null nếu không tìm thấy phần tử. Generic giúp chỉ rõ loại element mong đợi.",
      codeExample: "const button = document.querySelector<HTMLButtonElement>(\"#save\");\nif (button) button.disabled = true;",
      explanation: "Vẫn cần xử lý trường hợp null.",
    },
    {
      id: 'sec-2',
      title: "Sự kiện DOM",
      content: "Có thể gắn listener và đọc value khi đã xác định element đúng loại. Optional chaining chỉ gọi khi giá trị tồn tại.",
      codeExample: "const input = document.querySelector<HTMLInputElement>(\"#name\");\ninput?.addEventListener(\"input\", () => console.log(input.value));",
      explanation: "Optional chaining ?. ngăn truy cập khi null hoặc undefined.",
    },
  ],
  exercise: {
    title: "Đọc giá trị input",
    instructions: "Viết readInputValue(input: HTMLInputElement | null): string. Nếu có input trả value, nếu không trả chuỗi rỗng.",
    starterCode: "function readInputValue(input: HTMLInputElement | null): string {\n  return \"\";\n}",
    hints: [
      "Dùng if (input) trước khi đọc input.value.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Đọc giá trị input an toàn",
        assertion: "if (readInputValue(null) !== \"\" || readInputValue({value:\"hello\"} as HTMLInputElement) !== \"hello\") throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "querySelector trả về gì nếu không tìm thấy phần tử?",
      options: [
        "undefined",
        "null",
        "false",
        "0",
      ],
      correctIndex: 1,
      explanation: "querySelector trả null nếu không có phần tử phù hợp.",
    },
  ],
  summary: [
    "DOM API thường có thể trả về null.",
    "Dùng generic querySelector để có kiểu element phù hợp.",
  ],
};
