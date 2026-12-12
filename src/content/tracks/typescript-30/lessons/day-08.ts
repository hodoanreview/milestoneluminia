import { Lesson } from '@/content/types';

export const day08: Lesson = {
  id: 'day-08',
  orderLabel: '08',
  title: "Array và Object trong JavaScript",
  estimatedMinutes: 30,
  objectives: [
    "Tạo, đọc và cập nhật array và object.",
    "Sử dụng map, filter và find.",
    "Hiểu destructuring và spread.",
  ],
  sections: [
    {
      id: 'sec-1',
      title: "Array và phương thức mảng",
      content: "Array lưu danh sách có thứ tự. map biến đổi phần tử; filter giữ phần tử thỏa điều kiện; find trả phần tử đầu tiên phù hợp.",
      codeExample: "const prices = [100, 200, 300];\nconst doubled = prices.map(x => x * 2);\nconst expensive = prices.filter(x => x >= 200);",
      explanation: "map/filter trả mảng mới; find trả phần tử hoặc undefined.",
    },
    {
      id: 'sec-2',
      title: "Object, destructuring và spread",
      content: "Object lưu dữ liệu theo key-value. Destructuring lấy thuộc tính ra biến; spread sao chép/kết hợp object hoặc array ở mức nông.",
      codeExample: "const user = { name: \"An\", age: 20 };\nconst { name, age } = user;\nconst updated = { ...user, age: 21 };",
      explanation: "Spread không sao chép sâu object lồng bên trong.",
    },
  ],
  exercise: {
    title: "Lọc tên sản phẩm còn hàng",
    instructions: "Viết getAvailableNames(products) trả về tên các sản phẩm có inStock true.",
    starterCode: "const products = [{name:\"Desk\",inStock:true},{name:\"Lamp\",inStock:false}];\nfunction getAvailableNames(products) {\n  return [];\n}",
    hints: [
      "Dùng filter rồi map.",
    ],
    testCases: [
      {
        id: 'tc-1',
        description: "Chỉ lấy tên sản phẩm còn hàng",
        assertion: "const names = getAvailableNames(products); if (JSON.stringify(names) !== JSON.stringify([\"Desk\"])) throw new Error(\"Sai\");",
      },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question: "Phương thức nào tạo mảng mới bằng cách biến đổi từng phần tử?",
      options: [
        "find",
        "map",
        "filter",
        "push",
      ],
      correctIndex: 1,
      explanation: "map biến đổi từng phần tử và tạo mảng mới.",
    },
  ],
  summary: [
    "Array lưu danh sách; object mô tả một thực thể.",
    "map, filter và find là phương thức mảng quan trọng.",
  ],
};
