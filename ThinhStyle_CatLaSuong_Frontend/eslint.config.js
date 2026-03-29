import js from "@eslint/js";
import globals from "globals";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist"] },
  {
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    files: ["**/*.{ts,tsx}"],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      // 1. Cho phép Shadcn export hằng số cùng component
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],
      // 2. Cấm sử dụng 'any' (Đúng ý bạn muốn code sạch)
      "@typescript-eslint/no-explicit-any": "error",
      // 3. Cảnh báo khi có biến không sử dụng (Tránh tốn bộ nhớ)
      "@typescript-eslint/no-unused-vars": [
        "warn",
        {
          argsIgnorePattern: "^_",
          varsIgnorePattern: "^_",
        },
      ],
    },
  },
);
