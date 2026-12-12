import { Lesson } from '@/content/types';

export const day11: Lesson = {
  id: 'day-11',
  orderLabel: '11',
  title: "Array, Tuple và Literal Types",
  estimatedMinutes: 30,
  objectives: [
    "Khai báo mảng có kiểu phần tử cụ thể.",
    "Hiểu tuple và readonly array.",
    "Dùng literal type giới hạn giá trị.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Array và Tuple",
      content: "Mảng khai báo bằng number[] hoặc Array<number>. Tuple mô tả số phần tử và kiểu ở từng vị trí.",
      codeExample: "const scores: number[] = [8, 9, 10];\nconst userInfo: [string, number] = [\"An\", 20];\nconst names: readonly string[] = [\"An\", \"Bình\"];",
      explanation: "Tuple phù hợp với cặp tọa độ hoặc [tên, tuổi].",
    },
    {
      id: 'sec-2',
      title: "Literal type",
      content: "Literal type giới hạn biến vào một số giá trị cụ thể, ví dụ trạng thái đơn hàng.",
      codeExample: "type OrderStatus = \"pending\" | \"paid\" | \"cancelled\";\nlet status: OrderStatus = \"pending\";",
      explanation: "Union literal thường gọn hơn enum cho tập trạng thái nhỏ.",
    },
  ],
  exercise: {
    title: "Kiểm tra trạng thái",
    instructions: "Khai báo Status = todo | doing | done. Viết isFinished(status) trả true chỉ khi status là done.",
    starterCode: "type Status = \"todo\" | \"doing\" | \"done\";\nfunction isFinished(status: Status): boolean { return false; }",
    hints: [
      "So sánh status với chuỗi done.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Chỉ trạng thái done được coi là hoàn tất",
        assertion: "if (!isFinished(\"done\") || isFinished(\"todo\")) throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "number[] mô tả điều gì?",
      options: [
        "Một số",
        "Mảng gồm number",
        "Tuple hai số",
        "Một number",
      ],
      correctIndex: 1,
      explanation: "number[] là mảng có phần tử kiểu number.",
    },
  ],
  summary: [
    "Array type mô tả danh sách cùng kiểu.",
    "Tuple mô tả cấu trúc vị trí cố định; literal type giới hạn tập giá trị.",
  ],
};
