import { Lesson } from '@/content/types';

export const day22: Lesson = {
  id: 'day-22',
  orderLabel: '22',
  title: "Promise, async và await",
  estimatedMinutes: 30,
  objectives: [
    "Hiểu Promise biểu diễn kết quả bất đồng bộ.",
    "Dùng async/await.",
    "Khai báo kiểu Promise<T>.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Promise là gì?",
      content: "Promise đại diện kết quả sẽ có trong tương lai: pending, fulfilled hoặc rejected. Promise<T> hoàn tất với giá trị kiểu T.",
      codeExample: "function getScore(): Promise<number> { return Promise.resolve(95); }\ngetScore().then(score => console.log(score));",
      explanation: "Promise là cách biểu diễn kết quả bất đồng bộ, không đồng nghĩa luồng chạy song song.",
    },
    {
      id: 'sec-2',
      title: "async / await",
      content: "async làm hàm luôn trả về Promise. await chờ Promise hoàn tất trong hàm async.",
      codeExample: "async function loadName(): Promise<string> {\n  const name = await Promise.resolve(\"An\");\n  return name;\n}",
      explanation: "Kiểu trả về của async function là Promise chứa kiểu dữ liệu return.",
    },
  ],
  exercise: {
    title: "Lấy tên bất đồng bộ",
    instructions: "Viết async getUserName(): Promise<string> dùng await Promise.resolve(\"An\") rồi trả về tên.",
    starterCode: "async function getUserName(): Promise<string> {\n  const name = await Promise.resolve(\"An\");\n  return \"\";\n}",
    hints: [
      "Sau await, name là string; return trực tiếp name.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Trả về đúng tên người dùng",
        assertion: "getUserName().then(name => { if (name !== \"An\") throw new Error(\"Sai\"); });",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Hàm khai báo async luôn trả về gì?",
      options: [
        "string",
        "Promise",
        "number",
        "void",
      ],
      correctIndex: 1,
      explanation: "async function luôn trả về Promise.",
    },
  ],
  summary: [
    "Promise biểu diễn kết quả bất đồng bộ.",
    "async/await giúp luồng code dễ theo dõi hơn.",
  ],
};
