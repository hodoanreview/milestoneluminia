import { Lesson } from '@/content/types';

export const day27: Lesson = {
  id: 'day-27',
  orderLabel: '27',
  title: "Mini-project: Cập nhật, xóa, lọc và tìm kiếm",
  estimatedMinutes: 35,
  objectives: [
    "Cập nhật task bằng id và Partial<Task>.",
    "Xóa phần tử theo id.",
    "Lọc trạng thái và tìm từ khóa.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Cập nhật và xóa",
      content: "updateTask tìm task theo id và cập nhật các trường được truyền. deleteTask có thể trả boolean để báo có xóa được hay không.",
      codeExample: "function updateTask(id: string, changes: Partial<Task>): boolean {\n  const task = tasks.find(item => item.id === id);\n  if (!task) return false;\n  Object.assign(task, changes); return true;\n}",
      explanation: "Tránh cho phép cập nhật trường hệ thống như id nếu không cần.",
    },
    {
      id: 'sec-2',
      title: "Lọc và tìm kiếm",
      content: "filter tạo mảng mới gồm phần tử phù hợp. Chuẩn hóa chữ thường để tìm không phân biệt hoa thường.",
      codeExample: "function searchTasks(keyword: string): Task[] {\n  const key = keyword.trim().toLowerCase();\n  return tasks.filter(task => task.title.toLowerCase().includes(key));\n}",
      explanation: "filter không thay đổi mảng gốc.",
    },
  ],
  exercise: {
    title: "Viết filterTasks",
    instructions: "Viết filterTasks(status?, keyword?) lọc theo trạng thái nếu có, sau đó theo title không phân biệt hoa thường.",
    starterCode: "type TaskStatus = \"todo\" | \"in-progress\" | \"done\";\ninterface Task {id:string;title:string;status:TaskStatus;}\nconst tasks: Task[] = [{id:\"1\",title:\"Learn TS\",status:\"todo\"},{id:\"2\",title:\"Build App\",status:\"done\"}];\nfunction filterTasks(status?: TaskStatus, keyword?: string): Task[] { return []; }",
    hints: [
      "Bắt đầu với let result = tasks; filter lần lượt theo từng điều kiện.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Lọc đúng theo status và keyword",
        assertion: "const r = filterTasks(\"todo\", \"learn\"); if (r.length !== 1 || r[0].id !== \"1\") throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Partial<Task> phù hợp nhất với thao tác nào?",
      options: [
        "Tạo id",
        "Cập nhật một vài trường",
        "Biên dịch code",
        "Xóa module",
      ],
      correctIndex: 1,
      explanation: "Partial biến thuộc tính thành tùy chọn, phù hợp payload cập nhật.",
    },
  ],
  summary: [
    "Dùng Partial<Task> cho cập nhật một phần.",
    "filter cho phép kết hợp trạng thái và từ khóa.",
  ],
};
