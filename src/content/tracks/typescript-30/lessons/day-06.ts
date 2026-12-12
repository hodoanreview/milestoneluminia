import { Lesson } from '@/content/types';

export const day06: Lesson = {
  id: 'day-06',
  orderLabel: '06',
  title: "Vòng lặp for và while",
  estimatedMinutes: 25,
  objectives: [
    "Hiểu vì sao cần lặp qua nhiều phần tử.",
    "Sử dụng for, while và for...of.",
    "Biết dùng break và continue.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Vòng lặp for",
      content: "Vòng lặp thực hiện một khối lệnh nhiều lần. for thường dùng khi biết số lần lặp hoặc cần chỉ số.",
      codeExample: "for (let i = 1; i <= 3; i++) {\n  console.log(\"Lần\", i);\n}",
      explanation: "for gồm khởi tạo, điều kiện tiếp tục và cập nhật.",
    },
    {
      id: 'sec-2',
      title: "for...of và while",
      content: "for...of duyệt từng giá trị trong iterable. while lặp khi điều kiện còn đúng. break thoát vòng lặp; continue bỏ qua vòng hiện tại.",
      codeExample: "const names = [\"An\", \"Bình\", \"Chi\"];\nfor (const name of names) {\n  if (name === \"Bình\") continue;\n  console.log(name);\n}",
      explanation: "Luôn đảm bảo điều kiện dừng để tránh vòng lặp vô hạn.",
    },
  ],
  exercise: {
    title: "Tính tổng từ 1 đến n",
    instructions: "Viết sumTo(n: number): number trả về tổng từ 1 đến n; nếu n < 1 trả về 0.",
    starterCode: "function sumTo(n: number): number {\n  let total = 0;\n  // Viết vòng lặp\n  return total;\n}",
    hints: [
      "Dùng for với i bắt đầu từ 1; mỗi vòng cộng i vào total.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Tính đúng tổng từ 1 đến n",
        assertion: "if (sumTo(5) !== 15 || sumTo(1) !== 1 || sumTo(0) !== 0) throw new Error(\"Sai tổng\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Lệnh nào thoát vòng lặp ngay lập tức?",
      options: [
        "continue",
        "break",
        "return false",
        "skip",
      ],
      correctIndex: 1,
      explanation: "break kết thúc vòng lặp gần nhất.",
    },
  ],
  summary: [
    "Dùng for khi cần chỉ số; for...of để duyệt giá trị.",
    "Nhớ điều kiện dừng của while.",
  ],
};
