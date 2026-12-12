import { Lesson } from '@/content/types';

export const day02: Lesson = {
  id: 'day-02',
  orderLabel: '02',
  title: "Biến: let, const và template literal",
  estimatedMinutes: 20,
  objectives: [
    "Hiểu biến dùng để lưu dữ liệu.",
    "Phân biệt let và const.",
    "Biết nội suy biến bằng template literal.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Khai báo biến",
      content: "Biến là tên đại diện cho một giá trị. Ưu tiên const nếu không cần gán lại; dùng let khi giá trị thay đổi.",
      codeExample: "const studentName = \"An\";\nlet score = 8;\nscore = 9;\nconsole.log(studentName, score);",
      explanation: "const không cho gán lại biến; object/array khai báo const vẫn có thể thay đổi nội dung.",
    },
    {
      id: 'sec-2',
      title: "Template literal",
      content: "Dùng dấu backtick và `${...}` để chèn biến hoặc biểu thức vào chuỗi.",
      codeExample: "const name = \"An\";\nconst day = 2;\nconsole.log(`Xin chào ${name}, ngày ${day}`);",
      explanation: "Template literal thường dễ đọc hơn nối chuỗi bằng dấu cộng.",
    },
  ],
  exercise: {
    title: "Tạo câu giới thiệu",
    instructions: "Viết makeProfile(name: string, course: string, days: number): string trả về câu giới thiệu có đủ ba giá trị.",
    starterCode: "function makeProfile(name: string, course: string, days: number): string {\n  return \"\";\n}",
    hints: [
      "Dùng template literal để chèn name, course và days.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Hàm tạo câu giới thiệu chính xác",
        assertion: "if (makeProfile(\"An\", \"TypeScript\", 2) !== \"An đang học TypeScript và đã hoàn thành 2 ngày.\") throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Từ khóa nào phù hợp khi biến không cần gán lại?",
      options: [
        "let",
        "const",
        "var",
        "static",
      ],
      correctIndex: 1,
      explanation: "const là lựa chọn mặc định khi không cần gán lại.",
    },
  ],
  summary: [
    "Ưu tiên const; chỉ dùng let khi cần gán lại.",
    "Template literal dùng backtick và ${}.",
  ],
};
